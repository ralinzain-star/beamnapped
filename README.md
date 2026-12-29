# Beamnapped

![A pixel office with a hole in its floor. The staff fall into a sky full of clouds, where an alien cat catches them](art/poster.png)

Your boss sent a message. Abduct it.

Tired of staring at things that ruin your day? Summon a tiny UFO, let the cat inside beam them straight off the webpage, and enjoy the peace. You can always return them later, if you must.

Beamnapped is a free Chrome extension.

Alice only wanted to send Bob a message. There was a cat in the middle. Now it is abducting the entire office.

**[Add to Chrome](https://chromewebstore.google.com/detail/beamnapped/gkmlpahbloiljjbjijkknjdodjjomhlh)** · [Meet everyone](https://ralinzain-star.github.io/beamnapped/) · [Buy me a coffee](https://ko-fi.com/minghsih)

## How it works

[![A saucer lifting messages out of a made-up office chat](video/chat.jpg)](https://ralinzain-star.github.io/beamnapped/#how)

Drag the saucer over messages. Click a coworker to make them huge. Turn a photo into a pixel person and beam them up too. The photo stays on your computer. [Watch both demos](https://ralinzain-star.github.io/beamnapped/#how).

## The office

| | |
|---|---|
| <img src="art/portrait-alice.png" width="180" alt="Alice in pixel art"> | **Alice. Product design, and the rest**<br>Thanks to AI, her job title is basically “Everyone.” Her daily anxiety runs on a tight loop: dodging Bob and watching her token count hit zero. |
| <img src="art/portrait-bento.png" width="180" alt="Bento in pixel art"> | **Bento. Engineer, probably**<br>He’s having an existential crisis over his job title. Technically he’s an engineer, though his actual job is mostly figuring out what humans actually mean. Now he’s practicing voice-chatting with the AI just to calm his nerves. |
| <img src="art/portrait-miso.png" width="180" alt="Miso in pixel art, holding a bubble tea"> | **Miso. The PM, plus bubble tea**<br>A PM held together purely by bubble tea. The order never changes: half sugar, less ice, no scope. One cup fuels an entire sprint. This one just hit the floor, which means everything is due by EOD. |
| <img src="art/portrait-bob.png" width="180" alt="Bob in pixel art, holding a briefcase"> | **Bob. The boss**<br>Read one post about AI, so now everyone is ten times faster. Asked the chatbot who the best boss is. It said that is a great question. |
| <img src="art/portrait-pip.png" width="180" alt="Pip in pixel art, carrying a pizza box"> | **Pip. Does not work here**<br>The delivery guy. Jeff Bezos says a team should be small enough to feed with two pizzas. This office ordered fourteen and still calls itself a small team. Pip doesn’t even work here, and he’s still the only one who ships. |
| <img src="art/portrait-cat.png" width="180" alt="A gray cat in pixel art"> | **A cat**<br>Whose cat? Nobody adopted it. |
| <img src="art/portrait-cow.png" width="180" alt="A cow in pixel art"> | **A cow**<br>Whose cow? HR sent one email about it, and the cow replied all. |

## Run it from the source

The whole extension is in [`extension/`](extension/). Plain JavaScript, no build step, and no sound.

1. Download [`beamnapped.zip`](https://github.com/ralinzain-star/beamnapped/releases/latest/download/beamnapped.zip) and unzip it.
2. Open `chrome://extensions` and turn on Developer mode.
3. Press Load unpacked and choose the unzipped folder.

## Privacy

The extension collects nothing. This website counts visits with Microsoft Clarity. [Read the privacy policy](https://ralinzain-star.github.io/beamnapped/privacy/).

## Adding pages to this website

Each folder is one page, except `art/`, `video/` and `extension/`. Make a folder with an `index.html` inside. Keep `privacy/` where it is, because the Chrome Web Store listing links to it.
