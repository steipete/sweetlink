// Compile against the package exports without workspace aliases or skipLibCheck.
import { createSweetLinkClient } from "sweetlink/runtime/browser";

createSweetLinkClient({
  onConsoleEvents(events) {
    for (const event of events) console.log(event.level);
  },
});
