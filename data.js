/*
 * ALL THE FAKE DATA LIVES HERE. Nothing in this file is real.
 * This file goes on a public page: never put real names, places,
 * addresses, camera links or passwords in it.
 *
 * status is always "ok", "warn" or "down".
 * word (optional) replaces the word shown beside the status icon.
 * Times are made up each time the page opens: ago(5) means 5 minutes earlier.
 */
const ago = (minutes) => Date.now() - minutes * 60000;

const HUD_DATA = {
  demo: true,
  updatedAt: ago(1),
  oldAfterMinutes: 10, // after this long the footer warns that the data is old

  // Each screen has up to 5 items. "note" is the small line under the name.
  // "facts" are the lines on the details page (up to 4). A time goes in as { time: ... }.
  screens: [
    {
      title: "Home",
      items: [
        { name: "Sensors", status: "ok", note: "8 of 8 reporting",
          facts: [["Reporting", "8 of 8"], ["Low battery", "None"], ["Last trip", { time: ago(4) }]] },
        { name: "Cameras", status: "down", note: "0 of 3 online",
          facts: [["Online", "0 of 3"], ["Last picture", { time: ago(26) }], ["Likely cause", "Recorder stopped"]] },
        { name: "Mesh", status: "warn", note: "4 of 5 nodes online",
          facts: [["Online", "4 of 5"], ["Offline", "Node D"], ["Low battery", "Node C, 18%"]] },
        { name: "Server", status: "ok", note: "Up 12 days",
          facts: [["Up for", "12 days"], ["Temperature", "52 °C"], ["Storage", "71% used"]] },
      ],
    },
    {
      title: "Alerts", // newest first
      items: [
        { name: "Gate opened", status: "warn", word: "OPEN", place: "Zone 1", time: ago(4),
          facts: [["Where", "Zone 1"], ["When", { time: ago(4) }], ["Sensor", "Contact 1"]] },
        { name: "Motion", status: "ok", word: "CLEAR", place: "Zone 2", time: ago(19),
          facts: [["Where", "Zone 2"], ["When", { time: ago(19) }], ["Sensor", "Motion 2"]] },
        { name: "Water leak", status: "down", word: "WET", place: "Zone 3", time: ago(47),
          facts: [["Where", "Zone 3"], ["When", { time: ago(47) }], ["Sensor", "Leak 1"]] },
        { name: "Door opened", status: "ok", word: "CLOSED", place: "Zone 4", time: ago(130),
          facts: [["Where", "Zone 4"], ["When", { time: ago(130) }], ["Sensor", "Contact 2"]] },
        { name: "Motion", status: "ok", word: "CLEAR", place: "Zone 1", time: ago(305),
          facts: [["Where", "Zone 1"], ["When", { time: ago(305) }], ["Sensor", "Motion 1"]] },
      ],
    },
    {
      title: "Mesh",
      items: [
        { name: "Node A", status: "ok", word: "ONLINE", place: "Battery 96%", time: ago(2),
          facts: [["Battery", "96%"], ["Last heard", { time: ago(2) }], ["Signal", "Strong"]] },
        { name: "Node B", status: "ok", word: "ONLINE", place: "Battery 74%", time: ago(5),
          facts: [["Battery", "74%"], ["Last heard", { time: ago(5) }], ["Signal", "Good"]] },
        { name: "Node C", status: "warn", word: "LOW", place: "Battery 18%", time: ago(8),
          facts: [["Online", "Yes"], ["Battery", "18%, charge soon"], ["Last heard", { time: ago(8) }], ["Signal", "Good"]] },
        { name: "Node D", status: "down", word: "OFFLINE", place: "Battery 41%", time: ago(190),
          facts: [["Last battery", "41%"], ["Last heard", { time: ago(190) }], ["Signal", "None"]] },
        { name: "Node E", status: "ok", word: "ONLINE", place: "Battery 88%", time: ago(3),
          facts: [["Battery", "88%"], ["Last heard", { time: ago(3) }], ["Signal", "Weak"]] },
      ],
    },
    {
      title: "Server",
      items: [
        { name: "Server", status: "ok", word: "UP", note: "Up 12 days",
          facts: [["Up for", "12 days"], ["Services", "9 of 9 running"]] },
        { name: "Temperature", status: "ok", note: "52 °C",
          facts: [["Now", "52 °C"], ["Highest today", "61 °C"], ["Warns at", "80 °C"]] },
        { name: "Storage", status: "ok", note: "71% used",
          facts: [["Used", "5.7 of 8 TB"], ["Free", "2.3 TB"], ["Warns at", "85% used"]] },
      ],
    },
  ],
};
