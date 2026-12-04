# Business Hours

Edit one file to change hours across the entire website:

`assets/js/business-config.js`

The shared footer, contact page, and live Open Now / Closed indicator all read from this file.

## Current schedule

- Sunday: Closed
- Monday–Thursday: 5 PM–10 PM
- Friday–Saturday: 5 PM–1:30 AM (following morning)

Hours are grouped by opening day. Sunday has no opening session; Saturday's session ends Sunday at 1:30 AM. The `25:30` closing time represents 1:30 AM the following day.

The live status uses the `Pacific/Honolulu` time zone and refreshes every minute.
