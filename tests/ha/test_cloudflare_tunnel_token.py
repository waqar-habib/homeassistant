"""The token helper with made-up tokens and a made-up Supervisor. Run: python3 tests/ha/test_cloudflare_tunnel_token.py"""
import base64
import json
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[2] / "tools"))
import cloudflare_tunnel_token as T  # noqa: E402


def token(secret, tunnel="tunnel-1"):
    return base64.b64encode(json.dumps({"a": "account" * 4, "t": tunnel, "s": secret * 8}).encode()).decode()


OLD, NEW = token("old"), token("new")


class Fake:
    def __init__(self, current=OLD, answers=True):
        self.options, self.answers, self.calls, self.log = {"external_hostname": "", "additional_hosts": [], "tunnel_token": current}, answers, [], f"08:00 {T.CONNECTED}\n08:01 quiet\n"

    def __call__(self, path, body=None, method=None):
        self.calls.append(path)
        if path == "info":
            return json.dumps({"data": {"options": self.options}})
        if path == "options":
            self.options = body["options"]
        if path == "restart":
            self.log += "09:00 starting\n" + (f"09:01 {T.CONNECTED}\n" if self.answers else "09:01 Unauthorized\n")
        return self.log


class Helper(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.TemporaryDirectory()
        self.path, self.said = Path(self.dir.name) / "secrets.yaml", []
        self.path.write_text(f"# mine\nother: \"x\"\n{T.NAME}: \"before\"\nlast: 1\n")

    def tearDown(self):
        self.dir.cleanup()

    def run_with(self, api, new=NEW):
        return T.install(new, self.path, api, lambda s: None, self.said.append)

    def test_new_token_goes_in(self):
        api = Fake()
        self.assertTrue(self.run_with(api))
        self.assertEqual(self.path.read_text(), f"# mine\nother: \"x\"\nlast: 1\n{T.NAME}: \"{NEW}\"\n")
        self.assertEqual(self.path.stat().st_mode & 0o777, 0o600)
        self.assertEqual(api.options, {"external_hostname": "", "additional_hosts": [], "tunnel_token": T.REF})
        self.assertNotIn(NEW, "".join(self.said))

    def test_a_connection_from_before_the_restart_does_not_count(self):
        self.assertFalse(self.run_with(Fake(answers=False)))

    def test_wrong_tokens_change_nothing(self):
        before = self.path.read_text()
        for bad in (OLD, token("new", "tunnel-2")):
            api = Fake()
            with self.assertRaises(ValueError) as e:
                self.run_with(api, bad)
            self.assertNotIn(bad, str(e.exception))
            self.assertEqual((api.calls, self.path.read_text()), (["info"], before))

    def test_next_time_the_old_value_is_a_reference(self):
        self.assertTrue(self.run_with(Fake(current=T.REF)))

    def test_reading_what_was_pasted(self):
        self.assertEqual(T.decode(f"sudo cloudflared service install {NEW}\n")[0], NEW)
        self.assertEqual(T.decode(NEW.rstrip("="))[1]["t"], "tunnel-1")
        for bad in ("", "hello", NEW[:70], f"{NEW} {OLD}", "eyJ" + "x" * 90):
            with self.assertRaises(ValueError):
                T.decode(bad)


if __name__ == "__main__":
    unittest.main()
