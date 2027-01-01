# Changelog

Every commit on `main` publishes a release. This file lists the changes that matter
to users, newest first. Chaque commit sur `main` publie une release ; ce fichier
résume les changements importants, les plus récents d'abord.

## 2027-01-01

### Added / Ajouté
- **Arm result / retour d'armement** : `alarmo_plus.arm` (and `alarmo.arm`) returns
  `{armed, reason, sensors}`; `raise_on_failure: true` makes a refused arming an error
  (open sensors, invalid code, command not allowed). Off by default.
- **Configuration check / contrôle de la configuration** (Health > Configuration):
  deleted sensors, lamps, sirens and action targets, actions without target or service,
  empty areas. The findings are also Repairs until solved, and the Health menu entry
  shows the number of sensors needing attention.
- **Diagnostics** download with codes, recipients and personal data redacted.
- **Critical notifications** for the Companion app (iOS critical alert, Android alarm
  channel): on by default for a trigger, switchable per notification.
- **Notification buttons**: Disarm, Stop the siren, Arm anyway, Try again. None by
  default; the siren button needs no code.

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
