# WordClock2

A clock that tells the time the way people do: *"It's just about twenty-five past one."*

**[Try the demo](https://core121.github.io/WordClock2/)** or [see it with weather](https://core121.github.io/WordClock2/?weather=icon&weatherlocation=Denver,+CO).

A customizable web wallpaper for [Wallpaper Engine](https://www.wallpaperengine.io/) that also runs in a browser. Built with Angular.

![WordClock2 showing the time in words](docs/screenshot.jpg)

## Features

- Rounds to the nearest five minutes, with wording that hints at how close it is ("exactly", "almost", "a little after")
- Fades between times, types them out or changes at once
- Sits at the top, middle or bottom of the screen
- Words or a classic letter grid
- English, Spanish, German and French
- Optional sky background that follows the sun, or live weather with rain, snow, fog and lightning
- Optional weather for the day, as text or an animated icon, at the top or bottom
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

You need [Node.js](https://nodejs.org/) 22 or later.

1. Download `wordclock2-wallpaper.zip` from the [latest release](https://github.com/Core121/WordClock2/releases/latest) and extract it. Or run `npm ci` and `npm run wallpaper`, then use the `dist/wallpaper` folder.
2. If you don't have a project for the clock yet, open the Wallpaper Editor in Wallpaper Engine and drag `app/index.html` onto **Create Wallpaper**.
3. Open the project in the editor, choose **Edit > Open in Explorer** and copy the folder's path. Then close the editor.
4. In the extracted folder, run this with your project's path:

   ```bash
   node update-wallpaper.mjs "C:\path\to\your\project"
   ```

The script updates the clock and adds all the settings below. It keeps your title, preview, Workshop item and the default values you chose. The previous version goes in the `backups` folder next to the script.

To publish the update, open the project in the editor and choose **Workshop > Share Wallpaper on Workshop**.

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
| `temperatureunit` | `fahrenheit` (default) or `celsius` | Temperature unit |

In the page address, write colors as hex without the `#`, such as `fontcolor=ff8000`.

## Weather

![The clock with today's weather below it](docs/weather.jpg)

The weather and the live weather background need a location. The sky background uses it to follow the sun there. Without one, the sun is up from about 6 AM to 6 PM.

The matched place is named under the weather. If it's the wrong one, add the state or country. If nothing matches, a message says so; try just the city.

The forecast updates every 30 minutes, when the date changes, and within a minute or so of the computer waking. If it can't be loaded, only the clock and the sky show, and it tries again every minute.

Weather data comes from [Open-Meteo](https://open-meteo.com/) under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), and is free for non-commercial use. When the weather or a sky background is on, the location you enter is sent to Open-Meteo.

Icons are from [Meteocons](https://meteocons.com/) by Bas Milius, under the [MIT License](src/assets/weather/LICENSE). The icons and backgrounds stay still if your system is set to reduce motion.
