# Cap the Bottle

You are a robot arm. Six everyday tasks that humans pass 100% of the time and the best AI passes 1.7% of the time. You have 90 seconds.

A fan game based on the Six Easy Tasks robot benchmark. Not affiliated with its authors.

## Play

Open `index.html` in a browser, or play the hosted version.

| Key | Joint |
| --- | --- |
| A | shoulder |
| S | elbow |
| D | wrist |
| Space | grip |

Hold a key and its joint moves. Let go and it springs back. Touch controls appear on phones.

Six tasks: Bottle, Envelope, Padlock, Backpack, Container and Zip-lock. There's also a daily bottle that is the same for everyone each UTC day.

## Develop

The whole game is `index.html`. Physics lives in `<script id="sim">` with no DOM access, so the tests can run it in Node:

```sh
node tests/levels.mjs
```

A scripted player wins every task the intended way and checks the wrong ways fail.

Three.js loads from jsDelivr.
