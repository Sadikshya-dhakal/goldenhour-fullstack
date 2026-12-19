GoldenHour EMS - Pokhara demo (front end only, dummy data)

Run: open index.html in Chrome with internet on (needs Tailwind CDN, Leaflet and OpenStreetMap tiles).
Better: run a local server so everything loads the same way:
  python3 -m http.server 8000   then open http://localhost:8000

Files
  index.html   page layout + Tailwind component styles
  js/data.js     hospitals, junction coordinates, roads, app state
  js/routing.js  traffic-aware shortest path + hospital ranking
  js/map.js      Leaflet/OSM map (SVG fallback) + hospital cards
  js/mist.js     voice/text to MIST report + sanity checks
  js/er.js       ER pre-arrival board + countdowns
  js/app.js      render(), events, start-up (must load last)
  img/           put manipal.jpg, gmc.jpg, wrh.jpg, fishtail.jpg, charak.jpg here
