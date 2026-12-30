# WordClock2

A clock that tells the time the way people do: *"It's just about twenty-five past one."*

Built with Angular. Runs in a browser, or as a customizable web wallpaper in [Wallpaper Engine](https://www.wallpaperengine.io/).

![WordClock2 showing the time in words](docs/screenshot.jpg)

## Features

- Rounds to the nearest five minutes, with wording that hints at how close it is ("exactly", "almost", "a little after")
- Fades between times
- Optional time of day ("in the evening") and weekday

## Run it

```bash
npm ci
npm start
```

Then open <http://localhost:4200>.

Run the tests with `npm test`.

## Use it as a wallpaper

Run `npm run build`, then import `dist/wordclock2/browser/index.html` into the Wallpaper Engine editor.

To make it customizable, add user properties with these keys:

| Key | Type | Controls |
| --- | --- | --- |
| `fontcolor` | Color | Text color |
| `backgroundcolor` | Color | Background color |
| `fontsize` | Number | Text size in pixels (default 96) |
| `textalignment` | `left`, `center` or `right` | Text alignment |
| `timeperiod` | Boolean | Show the time of day |
| `weekday` | Boolean | Show the weekday |
