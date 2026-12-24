// Snapshot of live entity IDs and typical states (docs/ux-handoff/ui_inventory.md, 2026-12-24).
// User IDs are fake. Camera pictures are empty: the harness never talks to Home Assistant.
import type { HassEntity } from '../src/types';

const out: Record<string, HassEntity> = {};
function e(entity_id: string, state: string, attributes: Record<string, unknown> = {}): void {
  out[entity_id] = { entity_id, state, attributes, last_changed: '2026-12-24T06:00:00+00:00', last_updated: '2026-12-24T06:00:00+00:00' };
}
const rgbw = { supported_color_modes: ['color_temp', 'rgbw'], min_color_temp_kelvin: 1800, max_color_temp_kelvin: 6500 };
const hs = { supported_color_modes: ['color_temp', 'hs'], min_color_temp_kelvin: 2500, max_color_temp_kelvin: 6500 };
const onoff = { supported_color_modes: ['onoff'] };
function lamp(id: string, name: string, caps: Record<string, unknown>, state = 'off') {
  e(id, state, { friendly_name: name, ...caps });
}
function group(id: string, name: string, members: string[], state = 'off') {
  e(id, state, { friendly_name: name, supported_color_modes: ['color_temp'], entity_id: members });
}

lamp('light.living_room_buffet', 'Buffet Lamp', rgbw);
lamp('light.living_room_console_lamp', 'Console Lamp', rgbw);
lamp('light.living_room_floor_lamp', 'Floor Lamp', rgbw, 'on');
lamp('light.living_room_side_table', 'Side Table Lamp', rgbw);
lamp('light.master_bedroom_waqars_lamp', "Waqar's Lamp", hs);
lamp('light.master_bedroom_mahams_lamp', "Maham's Lamp", hs);
lamp('light.master_bedroom_dresser', 'Dresser Lamp', hs);
lamp('light.kitchen_ceiling', 'Kitchen Ceiling Lights', onoff);
lamp('light.outdoor_porch', 'Porch Light', onoff, 'on');
lamp('light.outdoor_driveway', 'Driveway Light', onoff);
lamp('light.game_room_lamp', 'Game Room Lamp', rgbw);
lamp('light.guest_room_lamp', 'Guest Room Lamp', rgbw, 'unavailable');
lamp('light.guest_room_nightstand', 'Guest Nightstand', onoff);
lamp('light.study_nightstand', 'Study Nightstand', rgbw);
lamp('light.study_floor_lamp', 'Study Floor Lamp', onoff);
lamp('light.nursery_changing_table', 'Changing Table Lamp', hs);
lamp('light.nursery_floor_lamp', 'Nursery Floor Lamp', hs);
lamp('light.nursery_bookshelf', 'Bookshelf Lamp', rgbw);
lamp('light.820kiosk_screen', '820kiosk Screen', { supported_color_modes: ['brightness'] }, 'on');

group('light.living_room_lights', 'Living Room Lights', ['light.living_room_buffet', 'light.living_room_console_lamp', 'light.living_room_floor_lamp', 'light.living_room_side_table'], 'on');
group('light.master_bedroom_lights', 'Master Bedroom Lights', ['light.master_bedroom_waqars_lamp', 'light.master_bedroom_mahams_lamp', 'light.master_bedroom_dresser']);
group('light.kitchen_lights', 'Kitchen Lights', ['light.kitchen_ceiling']);
group('light.outdoor_lights', 'Outdoor Lights', ['light.outdoor_porch', 'light.outdoor_driveway'], 'on');
group('light.game_room_lights', 'Game Room Lights', ['light.game_room_lamp']);
group('light.guest_room_lights', 'Guest Room Lights', ['light.guest_room_lamp', 'light.guest_room_nightstand']);
group('light.study_lights', 'Study Lights', ['light.study_nightstand', 'light.study_floor_lamp']);
group('light.nursery_lights', 'Nursery Lights', ['light.nursery_changing_table', 'light.nursery_floor_lamp', 'light.nursery_bookshelf']);
group('light.downstairs_lights', 'Downstairs Lights', ['light.living_room_lights', 'light.kitchen_lights', 'light.master_bedroom_lights'], 'on');
group('light.upstairs_lights', 'Upstairs Lights', ['light.game_room_lights', 'light.guest_room_lights', 'light.study_lights']);
group('light.indoor_lights', 'Indoor Lights', ['light.downstairs_lights', 'light.upstairs_lights'], 'on');

e('media_player.nursery_hatch_media_player', 'playing', { friendly_name: 'Hatch Media Player', volume_level: 0.3 });
e('switch.nursery_hatch_brown_noise', 'on', { friendly_name: 'Hatch' });
e('switch.noor_s_bedtime', 'off', { friendly_name: "Noor's Bedtime" });
e('script.nursery_bedtime', 'off', { friendly_name: "Noor's bedtime" });
e('switch.hatch', 'on', { friendly_name: 'Hatch Rest Mini' });
e('scene.story_time', '2026-12-23T04:37:01+00:00', { friendly_name: 'Story time', entity_id: ['light.nursery_floor_lamp', 'light.nursery_changing_table', 'light.nursery_bookshelf'] });
e('scene.turn_on_lights', '2026-12-22T19:58:40+00:00', { friendly_name: 'Turn on lights', entity_id: ['light.living_room_buffet', 'light.master_bedroom_dresser', 'light.game_room_lamp'] });
e('scene.turn_off_lights', '2026-12-22T19:58:44+00:00', { friendly_name: 'Turn off lights', entity_id: ['light.kitchen_ceiling', 'light.living_room_buffet', 'light.study_nightstand'] });
e('scene.i_m_home', 'unknown', { friendly_name: "I'm Home", entity_id: [] });
e('scene.i_m_leaving', 'unknown', { friendly_name: "I'm Leaving", entity_id: [] });

e('climate.downstairs', 'heat_cool', { friendly_name: 'Downstairs', hvac_modes: ['off', 'heat', 'cool', 'heat_cool'], current_temperature: 69, target_temp_low: 69, target_temp_high: 72, temperature: null, min_temp: 50, max_temp: 90, temperature_unit: '°F' });
e('climate.upstairs', 'off', { friendly_name: 'Upstairs', hvac_modes: ['off', 'heat', 'cool', 'heat_cool'], current_temperature: 68, temperature: 71, min_temp: 50, max_temp: 90, temperature_unit: '°F' });
e('input_datetime.climate_hold_until_upstairs', '2026-12-23 00:25:13', { timestamp: 1798007113 });
e('input_datetime.climate_hold_until_downstairs', '2026-12-23 00:25:07', { timestamp: 1798007107 });

e('lock.living_room_front_door', 'locked', { friendly_name: 'Front Door' });
e('lock.804_front_door', 'locked', { friendly_name: '804 Front Door' });
e('cover.garage_door', 'closed', { friendly_name: 'Garage Door', device_class: 'garage', supported_features: 3 });
e('binary_sensor.garage_door_door_open', 'off', { friendly_name: 'Garage door open' });
e('sensor.living_room_front_door_battery_level', '97.0', { unit_of_measurement: '%' });

e('sensor.laundry_washer_current_status', 'power_off', { friendly_name: 'Washer' });
e('sensor.laundry_washer_remaining_time', 'unknown', { device_class: 'timestamp' });
e('sensor.laundry_washer_total_time', 'unknown', { unit_of_measurement: 'min' });
e('binary_sensor.laundry_washer_remote_start', 'off');
e('sensor.laundry_dryer_current_status', 'running', { friendly_name: 'Dryer' });
e('sensor.laundry_dryer_remaining_time', new Date(Date.now() + 20 * 60_000).toISOString(), { device_class: 'timestamp' });
e('sensor.laundry_dryer_total_time', '40', { unit_of_measurement: 'min' });
e('binary_sensor.laundry_dryer_remote_start', 'on');
e('sensor.kitchen_dishwasher_operating_mode', 'Off', { friendly_name: 'Dishwasher' });
e('sensor.kitchen_dishwasher_time_remaining', '4.3', { unit_of_measurement: 'h' });
e('binary_sensor.kitchen_dishwasher_remote_start_enable', 'on');
e('sensor.kitchen_oven_current_state', 'Off', { friendly_name: 'Oven' });
e('sensor.kitchen_oven_cook_time_remaining', '0.0', { unit_of_measurement: 'h' });
e('binary_sensor.kitchen_oven_remote_enabled', 'on');
e('sensor.kitchen_microwave_state_status', 'Off', { friendly_name: 'Microwave' });
e('binary_sensor.kitchen_microwave_remote_enable', 'off');
e('binary_sensor.kitchen_refrigerator_door', 'off', { friendly_name: 'Fridge door' });
e('sensor.kitchen_refrigerator_water_filter', '18', { unit_of_measurement: '%' });
e('vacuum.laundry_milos_poop_can_litter_box', 'docked', { friendly_name: 'Litter box' });

e('todo.shopping_list', '2', { friendly_name: 'Shopping list', supported_features: 15 });
e('media_player.living_room_homepod', 'idle', { friendly_name: 'Living Room HomePod', volume_level: 0.4 });
e('media_player.master_bedroom_homepod', 'idle', { friendly_name: 'Bedroom HomePod', volume_level: 0.3 });
e('media_player.living_room_tv_box', 'off', { friendly_name: 'Living Room TV' });
e('camera.outdoor_front_door_live_view', 'idle', { friendly_name: 'Front Door' });
e('camera.garage_door_camera', 'idle', { friendly_name: 'Garage' });
e('event.outdoor_front_door_ding', '2026-12-23T16:47:37+00:00', { event_type: 'ring' });
e('weather.forecast_home', 'clear-night', { temperature: 42, temperature_unit: '°F' });
e('sensor.next_prayer', 'Fajr', { starts_at: '2026-12-24T06:14:00-06:00', minutes_left: 366 });

e('assist_satellite.820kiosk_assist_satellite', 'idle');
e('switch.kiosk_charger', 'off', { friendly_name: 'Kiosk Charger' });
e('sensor.kiosk_battery_level', '49', { unit_of_measurement: '%' });
e('input_boolean.kiosk_charging_rule', 'on', { friendly_name: 'Kiosk charging rule' });
e('input_boolean.kiosk_sustained_wake', 'on', { friendly_name: 'Wake on motion by day' });
e('binary_sensor.820kiosk_motion', 'off');
e('binary_sensor.820kiosk_connectivity', 'on');
e('sensor.820kiosk_battery_temperature', '81.5', { unit_of_measurement: '°F' });
e('binary_sensor.system_networkpi', 'on', { friendly_name: 'networkpi' });
e('switch.adhan_pause', 'off', { friendly_name: 'Pause Prayer' });
e('switch.skip_evening_lights_tonight', 'off', { friendly_name: 'Skip evening lights tonight' });

e('person.waqar_habib', 'home', { friendly_name: 'Waqar', user_id: 'user-waqar' });
e('person.maham_habib', 'home', { friendly_name: 'Maham', user_id: 'user-maham' });
e('person.kiosk_tablet', 'unknown', { friendly_name: 'Kiosk tablet', user_id: 'user-kiosk' });

export const fixtureStates = out;
