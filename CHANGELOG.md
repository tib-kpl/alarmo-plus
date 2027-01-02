# Changelog

Alarmo Plus is a fork of [Alarmo](https://github.com/nielsfaber/alarmo). Every commit
on `main` publishes a release (`v<alarmo version>-plus.<build>`); this file groups what
changed for users, newest first, since the fork was created on 2026-12-27.

Alarmo Plus est un fork d'[Alarmo](https://github.com/nielsfaber/alarmo). Chaque commit
sur `main` publie une release ; ce fichier regroupe les changements importants pour les
utilisateurs, les plus récents d'abord, depuis la création du fork le 2026-12-27.

## 2027-01-02

### Added / Ajouté
- **Activity of keypads and sirens / activité des pavés et sirènes**: their lists get
  an Activity column, like the sensors: the changes of the device per two hours over
  the last seven days (its states that change, keys pressed), read from the history
  for the past days. Settings, diagnostics and readings (battery, signal) are left
  out. / leurs listes ont une colonne Activité, comme les capteurs : les changements
  de l'appareil par tranche de deux heures sur sept jours (ses états qui changent,
  les touches appuyées), repris de l'historique pour les jours passés. Réglages,
  diagnostics et mesures (batterie, signal) ne comptent pas.
- **Zigbee sirens / sirènes Zigbee**: new model that drives each Zigbee siren by what
  it can do. Zigbee2MQTT describes each device (bridge/devices) and only sirens are
  offered, with only their own settings: "IAS WD" sirens (frient/Develco, Heiman,
  Bitron, Climax…) get their kinds of sound, level, strobe and a short beep (armed /
  disarmed) on chosen changes of the alarm, like the green light of the Ring siren;
  sirens switched on by a value (Sonoff SNZB-09P, Tuya NEO…) get their sound, volume
  and duration. On ZHA, devices with a siren entity of ZHA. /
  Nouveau modèle qui pilote chaque sirène Zigbee selon ce qu'elle sait faire :
  Zigbee2MQTT décrit chaque appareil et seules les sirènes sont proposées, avec leurs
  seuls réglages (type de son, niveau, flash, bip d'armement ; ou son, volume, durée).
- **Generic siren tone / tonalité des sirènes génériques**: a siren entity that offers
  several tones (Aeotec Siren 6, Zooz, Heiman, Tuya via ZHA…) plays the one chosen. /
  Une sirène qui propose plusieurs tonalités joue celle choisie.
- **Home Assistant 2027.9**: the sirens and keypads pages read the device list the
  way HA 2026.12 asks (the old way stops working in 2027.9), still fine on older HA. /
  Lecture de la liste des appareils à la façon de HA 2026.12 (l'ancienne cesse de
  marcher en 2027.9), toujours compatible avec les versions plus anciennes.
- A siren test whose device cannot be found says so. / Un test de sirène dont
  l'appareil est introuvable le dit.

- **Siren form / formulaire de sirène**: the entities and devices another siren already
  uses are no longer offered. / Les entités et appareils déjà utilisés par une autre
  sirène ne sont plus proposés.
- **Ring siren green light on changes / lumière verte sur les passages**: the green
  light can flash for chosen changes only, e.g. disarmed → armed away (from the start
  of the exit delay) and armed away → disarmed; the exit and entry delays do not count
  as a state. Flashing on each arrival in a state stays possible. The entity and device
  lists of the siren form can be searched by typing. /
  La lumière verte peut clignoter seulement pour les passages choisis (désarmée → absent
  dès le délai de sortie, absent → désarmée…) ; recherche en tapant dans les listes
  d'entités et d'appareils.
- **Sirens: two tabs / sirènes : deux onglets**: Sirens (the list, the status and the
  tests) and Settings (what they share). / Sirènes (liste, état, tests) et Réglages
  (réglages communs).

- **Sirens: own duration, name by default / sirènes : durée propre, nom par défaut**:
  each siren can have its own longest sound (empty: the one of the page, 0: until the
  alarm stops) besides its own volume; the others go on until their own end. The name
  follows the entity or device chosen unless typed by hand. /
  Chaque sirène peut avoir sa durée maximale en plus de son volume ; le nom reprend
  celui de l'entité ou de l'appareil choisi.
- **Home: one Activity card / accueil : une seule carte Activité**: the sensor lines are
  now a section of the Activity card, over the same 24 h / 7 days, with the number of
  detections of each sensor on the right. /
  Les lignes des capteurs sont une section de la carte Activité (même période, nombre
  de détections à droite) au lieu d'une carte à part.
- **Sirens one by one / sirènes une par une** (Sirens page): each siren has its own
  form, like the keypads, with the settings of its model. A generic siren is an entity
  (siren, switch, input_boolean) with its own volume. The **Ring Alarm Outdoor Siren**
  is driven directly over Z-Wave JS: its red light flashes with the sound when the
  alarm triggers; its logo can be lit at night (sunset to sunrise) at a chosen
  brightness, or always; its green light can flash when the alarm goes into chosen
  states (e.g. exit delay and disarmed). Test buttons for the siren (at a low test
  volume), the green light and the logo; a refused command is said. Sirens chosen
  before are kept as generic sirens. /
  Chaque sirène a son formulaire, comme les pavés. Générique : une entité avec son
  volume. Ring Outdoor Siren : lumière rouge avec la sirène, logo la nuit à la
  luminosité voulue, lumière verte aux changements d'état choisis, boutons de test.
- **Keypads / pavés numériques** (menu Codes/Keypads, new Keypads tab): Ring Alarm
  keypads, 1st and 2nd generation (Z-Wave JS), without blueprint. As many keypads as
  wanted, each with its own form (device, model, area). The keys arm home or away and
  disarm with the code typed, checked by Alarmo; the keypad shows disarmed, home, away,
  the exit and entry delays, the alarm, a refused code and open sensors. A second press
  (or Enter) arms anyway when sensors are open; the help keys fire
  `alarmo_plus_keypad` and the police/panic key can trigger the alarm. A Test block
  sends a display to the keypad. Each model is a driver, so more models can follow.
  Turn off the old blueprints for a keypad added here.
- **Sensor activity / activité des capteurs** (Sensors table): detections (motion seen,
  door opened) per two hours over seven days, read from the history at first.
- **Battery on phones / batterie sur téléphone** (Health table): the battery level is
  shown under the status when the screen is narrow.

- **Zigbee keypads / pavés Zigbee** (Codes/Keypads): IAS ACE keypads (frient/Develco
  KEPZB-110/KEYZB-110, Centralite 3400-D, Xfinity XHK1-UE/XHK1-TC), over Zigbee2MQTT
  (keys and displays by MQTT, the reply carries the keypad's transaction) or ZHA (keys
  from `zha_event`, the state copied to the ZHA alarm panel with its master code, the
  countdowns and "sensors open" sent to the cluster). The night key arms the night mode
  and night is shown. With ZHA, set your Alarmo code as ZHA master code and untick
  "code required to arm" (ZHA answers the keypad first).
- **Sensor activity on the home page / activité des capteurs sur l'accueil**: one line
  per sensor with a pulse at each detection (door opened, motion seen), over 24 h or
  7 days, read from the history; the alarm states above and the armed periods shaded
  behind the sensors; detections, active sensors, most active, open now; point at a line
  for the time and duration.

### Changed / Modifié
- **Menu order / ordre du menu**: Home, Alarm (was Settings), Sensors, Codes/Keypads,
  Sirens, Indicators, Notifications, Actions, Presence simulation, Health: setting up,
  then what happens from the most essential, then watching. Adding a sensor is a button
  under the list instead of a tab; in Health, Configuration comes after Sensors and the
  Notifications tab is now Alerts. /
  Accueil, Alarme (ex-Réglages), Capteurs, Codes/Pavés, Sirènes, Voyants, Notifications,
  Actions, Simulation de présence, Santé ; « Ajouter un capteur » devient un bouton ;
  dans Santé, Configuration après Capteurs et l'onglet Notifications devient Alertes.
- The Codes menu entry is now Codes/Keypads, with a Codes and users tab.

### Fixed / Corrigé
- **Extra notification targets / cibles supplémentaires**: a notify entity (called
  with `notify.send_message`, e.g. a tablet) now gets only the message and title; the
  data written for the phone of the same notification made it refuse the notification
  ("not a valid option at 'data'"). /
  Une entité de notification en cible supplémentaire ne reçoit plus que le titre et le
  message ; le `data:` du téléphone la faisait échouer.
- **Critical box decides / la case « critique » décide**: unchecked, a critical sound
  or level written in the code editor of the notification is taken away too (iOS
  `critical`, Android alarm channel); checked, it is added as before. The box also
  writes it in the code editor (the critical sound appears or goes away). /
  Décochée, un son critique écrit dans l'éditeur de code est retiré aussi ; la case
  modifie directement le YAML de la notification.
- **Notifications**: the Test button sends the notification exactly as a trigger does
  (critical only when chosen, buttons), and says which target refused it and why. A
  value left empty (e.g. `data:` with nothing under it) no longer makes Home Assistant
  refuse the notification ("not a valid option at 'data'. Got None"). /
  Le bouton Essai envoie la notification comme un vrai déclenchement (critique seulement
  si coché, boutons) et dit quelle cible l'a refusée ; une valeur laissée vide ne fait
  plus échouer la notification.
- **Back button / bouton Précédent**: opening a form, a detail page or a tab is now a
  step of the browser history, so "back" returns to the list and to the tab one was on
  instead of leaving the panel; the tab shown is kept in the address (`?tab=`).
- **History / historique**: "command not allowed" now says which command and in what
  state (e.g. "Arming away refused, alarm: Arming"); disarming an alarm already
  disarmed (sent by keypad blueprints at every Enter) is no longer written.
- Keypads tab empty on some installations: the search for keypads stopped on devices
  whose identifiers have more than two parts. The tab now says when Home Assistant must
  be restarted after an update, instead of staying empty.
- **Ring keypad generations / générations des pavés Ring**: the two generations were
  swapped. 4AK1SZ is the 2nd generation; the 1st is 4AK1E9 or 4AK1S7. A keypad already
  saved keeps its model: check the Model field in its form.
- **Keypad name / nom du pavé**: the name follows the device chosen in the form (it
  kept the first device's name); a name typed by hand is kept.
- Arming with a door that uses the exit delay open is not refused when the mode has an
  exit delay (test added: it already worked, the keypad asks again only otherwise).

## 2027-01-01

### Added / Ajouté
- **Arm result / retour d'armement**: `alarmo_plus.arm` (and `alarmo.arm`) returns
  `{armed, reason, sensors}`; `raise_on_failure: true` makes a refused arming an error
  (open sensors, invalid code, command not allowed). Off by default.
- **Configuration check / contrôle de la configuration** (Health > Configuration): deleted
  sensors, lamps, sirens and action targets, actions without target or service, empty
  areas. The findings are also Repairs until solved, and the Health menu entry shows the
  number of sensors needing attention.
- **Diagnostics** download with codes, recipients and personal data redacted.
- **Critical notifications** for the Companion app (iOS critical alert, Android alarm
  channel): on by default for a trigger, switchable per notification.
- **Notification buttons**: Disarm, Stop the siren, Arm anyway, Try again. None by
  default; the siren button needs no code.
- `CHANGELOG.md`.

### Changed / Modifié
- Home page colours follow the lamp colour code: disarmed green, home orange, away red,
  arming yellow, pending dark yellow, triggered magenta (vacation is now sky blue and
  custom bypass turquoise so that every state stays distinct).
- The arm modes are offered from least to most secure: home, night, away, vacation,
  custom.

### Fixed / Corrigé
- Menu: the pages already opened were blue and the others white (the shared style of
  visited links); every page now has the same colour.
- Frontend lint errors.

## 2026-12-31

### Added / Ajouté
- **Home**: presence simulation history card, one line per device (lamps in the colour
  they were given, shutters by how open, starts and stops, lamps left on), for the
  current or a past simulation, the last 24 h or 7 days. It sits below the alarm history.
- **Presence simulation**: a journal keeps the brightness and colour of the simulated
  lamps (Home Assistant does not record them); replays and saved histories use it, so
  lamps come back in the colour they had that day. Kept 14 days by default (1 to 60, per
  simulation).
- **Lights**: each lamp's own colour and brightness are remembered; a lamp that was off
  gets them back for a moment before being turned off, so it no longer comes back on in
  the indicator colour.
- **Health**: the past days are read from history for every device not read yet, also
  sensors added later, so the heartbeat chart is complete.

### Changed / Modifié
- Health: hovering anywhere over the heartbeat chart highlights the nearest window and
  shows its hours and number of messages right away (also on touch); the How it works tab
  explains the chart.

## 2026-12-30

### Changed / Modifié
- **Lights tab**: one labelled row per setting of a state (lamps, colour, colour lamps,
  lamps without colour, length, flashes), grouped under the state, same width for every
  control.

## 2026-12-29

### Added / Ajouté
- **Sirens tab**: the chosen sirens sound while an area is triggered and stop when the
  alarm is disarmed or back to armed. Areas, maximum duration, volume, test and stop
  buttons; a silent alarm leaves them off until a normal sensor triggers.
- **Home**: control each area (modes, disarm, code, reason when refused) in the banner,
  with the countdown of the delays, the sensors put aside, the presence simulation switch
  and the actions and notifications in the history; open sensors counted live; area names
  in the history.
- **Home timeline**: the state of each area over 24 hours or 7 days, with the share of
  time armed, the events and key figures.
- **Lights**: lamps chosen per state (default list when a state has none), steady or
  flashing for lamps without colour, flash in colour, shown until the state changes.
- **Logbook**: each action or notification run writes to the area's logbook whether it
  went out, with the reason when it failed.
- **Admins** arm and disarm from the panel without a code, recorded under their Home
  Assistant name.
- Vertical main menu with Home first; Settings page with sub-tabs Alarm, Modes, Areas and
  Access.

### Fixed / Corrigé
- The `alarmo.*` service aliases are described (no more "Failed to load services.yaml").
  The entity selectors offer `alarmo_plus` entities.
- Chips show icons of any icon set (`hass:`, `hue:`...), not only `mdi:`.
- Entries created within the same second no longer replace each other.
- Health: sensors with a bad heartbeat first, then low battery.

### Changed / Modifié
- Phone menu with the same icons as the side menu, narrower vertical menu, areas in two
  aligned columns, compact banner on phones; the no-area warning shows on hover.

## 2026-12-28

### Added / Ajouté
- **Home page** (General > tabs Home, General, Modes, Areas): summary banner, zone and
  sensor tiles, activity chart (scale, counts and detail per bar) and the alarm history
  grouped by day with filters; one colour and icon per alarm state or mode; the activity
  messages are translated.
- **Silent alarm**: the Sensors tab is split into normal alarm, silent alarm and add a
  sensor; select sensors in the lists to move them between normal and silent alarm or
  remove them, with a sticky action bar.
- **Health**: heartbeat chart, notification settings (now / daily / off, quiet hours,
  summary, recovered, weekly), repairs for sensors that stop responding, tabs (sensors,
  notifications, settings, how it works), searchable recipients, learning of the last 7
  days from the history of Home Assistant, button to simulate a sensor problem, one line
  per device instead of per entity.
- **Actions and notifications**: checkboxes to enable, disable or delete several rows.
- Search field on all entity pickers (sensor, media player, weather, lux, temperature,
  illuminance).
- **Translations**: the 300 missing texts (health, presence, import, indicators, sensor
  tabs...) in the 20 other languages.

## 2026-12-27 (fork created / création du fork)

### Added / Ajouté
- **Presence simulation** tab, replacing the `presence_simulation` integration: replays
  the history of lights, covers and switches days later. Editor with tabs (General,
  Lighting, Shutters, Realism); each day replays a randomly drawn recorded day (never the
  same two days in a row); one `switch` per simulation; services `presence_start / stop /
  toggle / capture_snapshot` and the `alarmo_plus_presence_change` event; automatic start
  depending on the alarm mode; lamps left on when it is dark.
- **Shutters** in the simulation: sunrise/sunset or fixed times, random shift, staggered
  moves, lowering when it is hot (sensor, or sun position and weather without sensors),
  separate restore setting (off by default).
- **Rename to `alarmo_plus`** so that it installs next to the original Alarmo, with an
  **Import from Alarmo** button, an **Import from presence_simulation** button, the
  `alarmo.*` services kept as aliases, and a migration guide in the README.
- **Temporary door bypass** (`alarmo_plus.bypass`), **activity logbook**, command
  serialisation and security hardening.
- **Silent alarms**, **per-sensor filters** on actions and notifications, panel access
  for chosen non-admin users, and the `alarmo_plus.trigger` service.
- **Sensor health**: low-battery and unresponsive sensors (thresholds from Pulse),
  learned reporting rhythm, Health tab, `sensor_problem` / `sensor_ok` events for actions
  and notifications.
- **Indicator lights** (Lights tab): colour lamps show the alarm state for a few seconds,
  then go back to their state; flashing for lamps without colour, plugs (switches) too,
  original state kept across consecutive indications, flash speed up to 30 seconds,
  disarmed colour only after chosen modes.
- Separate **Notifications** tab, several notification targets, full-width tables with
  more columns, sorting remembered on every column, discreet search, search and sorting
  in the add-sensors table.
- Fixes ported from the original Alarmo: stable `code_format`, trigger on master, forced
  arming bypasses only the sensors open at that moment, sensor group exit delay; arming is
  blocked by sensors that became unavailable while open; notification buttons obey
  required codes; `glass_break` class.
- **CI**: one workflow, a release for every commit after the checks pass, HACS validation
  retried once, failed tests run once more.

### Changed / Modifié
- Every page uses the full width and the same airy settings rows; on phones controls use
  the full width in stacked rows.
