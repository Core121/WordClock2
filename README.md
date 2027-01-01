# WordClock2

A clock that tells the time the way people do: *"It's just about twenty-five past one."*

**[Try the demo](https://core121.github.io/WordClock2/)** or [see it with weather](https://core121.github.io/WordClock2/?weather=icon&weatherlocation=Denver,+CO). The demo shows sample weather.

A customizable web wallpaper for [Wallpaper Engine](https://www.wallpaperengine.io/) that also runs in a browser. Built with Angular.

![WordClock2 showing the time in words](docs/screenshot.jpg)

## Features

- Rounds to the nearest five minutes, with wording that hints at how close it is ("exactly", "almost", "a little after")
- Fades between times, types them out or changes at once
- Sits at the top, middle or bottom of the screen, as far from the edge as you like
- Words or a classic letter grid
- English, Spanish, German and French
- Optional sky background that follows the sun, or live weather with rain, snow, fog and lightning
- Optional weather for the day, as text or an icon, at the top or bottom
- Optional time of day ("in the evening"), weekday, holiday messages and a birthday message

![The letter grid over live weather](docs/grid.jpg)

## Run it

```bash
npm ci
npm start
```

Then open <http://localhost:4200>.

Run the tests with `npm test`.

## Use it as a wallpaper

Subscribe to it on the [Steam Workshop](https://steamcommunity.com/sharedfiles/filedetails/?id=2224923860), then change the settings in Wallpaper Engine.

## Use it in a browser

Move the mouse and select the settings button at the top right. Your settings are saved in that browser, unless you opened the clock from a link with settings in it. Changes then go in the page address instead. **Copy link** makes a link that opens the clock with your settings, leaving out the birthday.

The [demo](https://core121.github.io/WordClock2/) can be installed as an app from the browser's menu. The clock then works offline.

## Settings

The keys are for Wallpaper Engine and the page address, such as <https://core121.github.io/WordClock2/?clockstyle=grid&background=sky>.

| Key | Values | Controls |
| --- | --- | --- |
| `clockstyle` | `words` (default) or `grid` | How the time is shown |
| `language` | `en` (default), `es`, `de` or `fr` | Language of the clock, weather and messages |
| `fontcolor` | Color (default white) | Text color |
| `fontsize` | 20 to 300 (default 96) | Text size in pixels. The grid shrinks to fit the screen. |
| `textalignment` | `left` (default), `center` or `right` | Alignment |
| `clockposition` | `top` (default), `middle` or `bottom` | Where the clock goes on the screen |
| `clockmargin` | 0 to 40 (default 18) | Distance of the clock from the top or bottom of the screen, in percent of its height |
| `textchange` | `fade` (default), `type` or `instant` | How the words change |
| `timeperiod` | `true` or `false` (default) | Show the time of day, with words only |
| `weekday` | `true` or `false` (default) | Show the weekday, with words only |
| `specialdays` | `true` or `false` (default) | Show a message on holidays |
| `birthday` | Month and day, such as `5-14` | Show a message on this day |
| `background` | `color` (default), `sky` or `weather` | Solid color, the sky, or the sky with the current weather |
| `backgroundcolor` | Color (default black) | Color of the solid background |
| `backgroundimage` | Image file, in Wallpaper Engine only | Covers the solid background |
| `weather` | `off` (default), `text`, `icon` or `advice` | How today's weather is shown. Advice is a tip such as "Bring a sweater". |
| `weatherlocation` | City, such as `Denver, CO` or `London, UK` | Where the weather is for |
| `weatherposition` | `bottom` (default) or `top` | Where the weather goes on the screen |
| `weathermargin` | 0 to 30 (default 6) | Distance of the weather from the top or bottom of the screen, in percent of its height. The default clears a Windows taskbar at most sizes. Raise it if the taskbar still covers the weather. |
| `temperatureunit` | `fahrenheit` (default) or `celsius` | Temperature unit |

In the page address, write colors as hex without the `#`, such as `fontcolor=ff8000`.

## Weather

![The clock with today's weather below it](docs/weather.jpg)

The weather and the live weather background need a location. The sky background uses it to follow the sun there. Without one, the sun is up from about 6 AM to 6 PM.

The matched place is named under the weather. If it's the wrong one, add the state or country. If nothing matches, a message says so; try just the city.

The forecast updates every 30 minutes, when the date changes, and within a minute or so of the computer waking. If it can't be loaded, only the clock and the sky show, and it tries again every minute.

Weather data comes from [Open-Meteo](https://open-meteo.com/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), and is free for non-commercial use. When the weather or a sky background is on, the location you enter is sent to Open-Meteo. The demo never contacts it.

Icons are from [Meteocons](https://meteocons.com/) by Bas Milius, under the [MIT License](src/assets/weather/LICENSE). The backgrounds stay still if your system is set to reduce motion.
