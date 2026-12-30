# State of the House widget, redesign (I176), for Paper 1.8.0

Status: **approved by the owner on 2026-12-30 (D186), built as Paper 1.8.0.** Changes by the owner: "No Issues Detected", "Six Items Validated", "Batteries" instead of "Low Batteries"; it replaces Worth a Look. As built, what needs a look is counted as "2 Issues Detected".

## Intent

One glance says whether the house is all right, and each person chooses what it shows.

```
State of the House                    Edit
All Secure              (or "2 Things to Check", red)
Front Door          Locked
Garage              Closed
Lights              3 On
Upstairs            69°, Auto
Downstairs          70°, Auto
Cameras             2 of 2 Online
```

## Rules

1. The top line sums it up. Rows that need attention go to the top, in red, with a word as well as the color.
2. Status only: nothing is switched or unlocked here. A tap on a row opens its page. Doors stay on the Doors widget.
3. Edit: a switch and up and down arrows per row, saved per person on all their devices, like Dock and Pages.
4. Rows on offer: Front Door, Garage, Lights, Upstairs, Downstairs, Cameras, Family, Appliances, Litter Box, Low Batteries, Shopping, Next Prayer. Default: the first six.
5. The "Worth a Look" warnings count into the top line, also when their row is switched off. The widget replaces Worth a Look (recommended, owner to confirm). Drawings: `docs/design/paper/v1.8-designs.html`.
6. Resizing: a wide widget shows two columns; rows that do not fit are behind Show All. Folded: the top line only.
7. A person sees only rows their permissions already allow.

## Approaches

| Approach | Trade-off |
|---|---|
| **Editable status list (recommended)** | Readable at every size, fits the current card style |
| Grid of status tiles | More visual, but takes more room and reads poorly on phones |
| Status with controls in the rows | Fewer taps, but puts lock and garage on a second widget |
