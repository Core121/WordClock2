# WordClock2

A clock that tells the time the way people do: *"It's just about twenty-five past one."*

Built with Angular. Runs in a browser, or as a customizable web wallpaper in [Wallpaper Engine](https://www.wallpaperengine.io/).

![WordClock2 showing the time in words](docs/screenshot.jpg)

## Features

- Rounds to the nearest five minutes, with wording that hints at how close it is ("exactly", "almost", "a little after")
- Fades between times
- Optional time of day ("in the evening") and weekday
- Optional weather for the day, as text or an icon, at the top or bottom

## Run it

```bash
npm ci
npm start
```

Then open <http://localhost:4200>.

Run the tests with `npm test`.

## Show the weather

![The clock with today's weather below it](docs/weather.jpg)

In a browser, add the settings to the address:

<http://localhost:4200/?weather=icon&weatherlocation=Denver,+CO>

| Key | Values | Controls |
| --- | --- | --- |
| `weather` | `off` (default), `text` or `icon` | How the weather is shown |
| `weatherlocation` | City, such as `Denver, CO` | Where to show the weather for. The matched place is named below it. |
| `weatherposition` | `bottom` (default) or `top` | Where it goes on the screen |
| `temperatureunit` | `fahrenheit` (default) or `celsius` | Temperature unit |

The forecast updates every 30 minutes. If you're offline, only the clock shows.

Weather data comes from [Open-Meteo](https://open-meteo.com/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), and is free for non-commercial use. When the weather is on, the location you enter is sent to Open-Meteo.

Icons are from [Meteocons](https://meteocons.com/) by Bas Milius, under the [MIT License](src/assets/weather/LICENSE). They stay still if your system is set to reduce motion.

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
| `weather` | Combo | See [Show the weather](#show-the-weather) |
| `weatherlocation` | Text input | See above |
| `weatherposition` | Combo | See above |
| `temperatureunit` | Combo | See above |
