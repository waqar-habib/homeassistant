import json,copy
d=json.load(open('demo.json'))
POP='habib-glass-gc-popups'
def btn(e,icon,name=None,**kw):
    b={'entity':e,'icon':icon}
    if name:b['name']=name
    b.update(kw);return b
CONF={'confirmation':{'text':'Are you sure?'}}
ROOMS={
 'Living room':('Living Room','mdi:sofa',[btn('light.living_room_lights','mdi:lightbulb-outline'),btn('media_player.living_room_living_room_homepod','mdi:speaker','HomePod'),btn('media_player.living_room_living_room_tv','mdi:television','TV'),btn('lock.living_room_front_door','mdi:door-closed-lock','Front door',tap_action={'action':'toggle','confirmation':{'text':'Lock or unlock the front door?'}})],['light.living_room_lights','media_player.living_room_living_room_homepod']),
 'Office':('Study','mdi:desk',[btn('light.study_lamp','mdi:lightbulb-outline','Lamp'),btn('switch.study_study_floor_lamp','mdi:floor-lamp','Floor lamp')],['light.study_lamp','switch.study_study_floor_lamp']),
 'Kitchen':('Kitchen','mdi:silverware-fork-knife',[btn('switch.kitchen_kitchen','mdi:power-socket-us','Outlet')],['switch.kitchen_kitchen']),
 "Kids' room":('Nursery','mdi:teddy-bear',[btn('light.nursery_lights','mdi:lightbulb-outline'),btn('light.nursery_hatch_light','mdi:weather-night','Hatch'),btn('media_player.nursery_hatch_media_player','mdi:speaker','Hatch sound')],['light.nursery_lights','light.nursery_hatch_light','media_player.nursery_hatch_media_player']),
 'Bedroom':('Master','mdi:bed',[btn('light.bedroom_lights','mdi:lightbulb-outline'),btn('media_player.master_bedroom_homepod','mdi:speaker','HomePod')],['light.bedroom_lights','media_player.master_bedroom_homepod']),
 'Laundry':('Laundry','mdi:tshirt-crew-outline',[btn('switch.laundry_washer_power','mdi:washing-machine','Washer'),btn('switch.laundry_dryer_power','mdi:tumble-dryer','Dryer')],['switch.laundry_washer_power','switch.laundry_dryer_power']),
 'Bathroom':('Game Room','mdi:controller',[btn('light.game_room','mdi:lightbulb-outline')],['light.game_room']),
 'Hallway':('Upstairs Guest','mdi:bed-double-outline',[btn('light.upstairs_guest','mdi:lightbulb-outline'),btn('switch.upstairs_guest_guest_nightstand','mdi:lamp','Nightstand')],['light.upstairs_guest','switch.upstairs_guest_guest_nightstand']),
 'Toilet':('Outdoor','mdi:tree-outline',[btn('switch.outdoor_lights','mdi:outdoor-lamp','Lights'),btn('cover.general_garage_door_garage_door','mdi:garage','Garage',tap_action={'action':'toggle','confirmation':{'text':'Open or close the garage door?'}}),btn('lock.804_front_door','mdi:door-closed-lock','804 door',tap_action={'action':'toggle','confirmation':{'text':'Lock or unlock the 804 front door?'}})],['switch.outdoor_lights']),
}
TINT={'Living Room':[255,190,120],'Study':[140,170,255],'Kitchen':[255,160,140],'Nursery':[190,160,255],'Master':[160,200,255],'Laundry':[150,220,220],'Game Room':[160,230,160],'Upstairs Guest':[255,210,150],'Outdoor':[120,200,150]}
def room(c):
    n,i,ents,imgents=ROOMS[c['name']]
    for k in ('image','image_position','image_on','info','contextual','entities','image_entities','count','status_below_x'): c.pop(k,None)
    c.update(name=n,icon=i,entities=ents,image_entities=imgents,max_entities=min(len(ents),4),
             glass_tint={'color':TINT[n],'strength':0.35},info=[])
def status(c):
    c['items']=[
     {'entity':'lock.living_room_front_door','icon':'mdi:lock-outline','text':'Front door locked','visible':{'state':'locked'}},
     {'entity':'lock.living_room_front_door','icon':'mdi:lock-open-variant-outline','text':'Front door unlocked','color':'orange','visible':{'state_not':['locked','unavailable','unknown']}},
     {'entity':'lock.804_front_door','icon':'mdi:lock-outline','text':'804 door locked','visible':{'state':'locked'}},
     {'entity':'lock.804_front_door','icon':'mdi:lock-open-variant-outline','text':'804 door unlocked','color':'orange','visible':{'state_not':['locked','unavailable','unknown']}},
     {'entity':'cover.general_garage_door_garage_door','icon':'mdi:garage-open-variant','text':'Garage open','color':'orange','visible':{'state_not':['closed','unavailable','unknown']}},
     {'entity':'cover.general_garage_door_garage_door','icon':'mdi:garage-variant','text':'Garage closed','visible':{'state':'closed'}}]
PEOPLE=[{'entity':'person.waqar_habib','battery':'sensor.waqars_iphone_battery_level','battery_state':'sensor.waqars_iphone_battery_state'},{'entity':'person.maham_habib','battery':'sensor.mahams_iphone_battery_level','battery_state':'sensor.mahams_iphone_battery_state'}]
NOW={'lights':[{'name':'Living Room','entities':['light.living_room_lights'],'icon':'mdi:sofa'},{'name':'Master','entities':['light.bedroom_lights'],'icon':'mdi:bed'},{'name':'Nursery','entities':['light.nursery_lights'],'icon':'mdi:teddy-bear'},{'name':'Upstairs','entities':['light.upstairs_lights'],'icon':'mdi:stairs-up'},{'name':'Outdoor','entities':['switch.outdoor_lights'],'icon':'mdi:tree-outline'}],
 'items':[{'entity':'media_player.living_room_living_room_homepod','name':'HomePod','room':'Living Room','icon':'mdi:speaker'},{'entity':'media_player.master_bedroom_homepod','name':'HomePod','room':'Master','icon':'mdi:speaker'},{'entity':'media_player.nursery_hatch_media_player','name':'Hatch','room':'Nursery','icon':'mdi:speaker'},{'entity':'media_player.living_room_living_room_tv','name':'TV','room':'Living Room','icon':'mdi:television'}]}
removed=[]
def walk(o):
    if isinstance(o,list):
        out=[]
        for x in o:
            if isinstance(x,dict):
                t=x.get('type')
                if t=='custom:glass-notifications': removed.append(t); continue
                if t=='custom:glass-calendar':
                    out.append({'type':'custom:glass-panel','glass':'none','padding':'12px 4px','cards':[{'type':'custom:glass-divider','name':'Calendar – coming soon','line':False}],'view_layout':x.get('view_layout',{})}); continue
                if t=='custom:glass-dock':
                    x['items']=[i for i in x['items'] if i['link'] not in ('#blinds','#energy')]
                if t=='custom:glass-room-card': room(x)
                if t=='custom:glass-status-bar': status(x)
                if t=='custom:glass-people': x['people']=PEOPLE
                if t=='custom:glass-now': x['lights']=NOW['lights']; x['items']=NOW['items']
                if t=='custom:glass-clock-weather':
                    x['weather']='weather.forecast_home'; x.pop('temperature_entity',None)
                if t=='custom:glass-date-header':
                    x.pop('nameday',None); x.pop('holidays',None)
            out.append(walk(x))
        return out
    if isinstance(o,dict):
        r={k:walk(v) for k,v in o.items()}
        if 'overlay_source' in r and isinstance(r['overlay_source'],dict): r['overlay_source']['dashboard']=POP
        r.pop('demo',None)
        return r
    return o
d=walk(d); d['title']='Habib Glass GC'
json.dump(d,open('home_gc.json','w'))
import re
s=json.dumps(d)
print(len(s),removed)
found=set(re.findall(r'\b(?:light|switch|sensor|binary_sensor|media_player|cover|climate|weather|calendar|alarm_control_panel|input_boolean|lawn_mower|vacuum|select|script|device_tracker|camera|lock|scene|automation)\.[a-z0-9_]+',s))
print('demo-only leftovers:',sorted(found-set(json.load(open('live.json')))))
