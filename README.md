# Probability for Data Science, with Zepto

Learn probability from 1,000 grocery orders. Every lesson has a working copy of the store on a phone, and the sums change as you move the sliders.

**Open it:** https://ai-santhosh.github.io/zepto-probability/

## Lessons

| Lesson | What you can try |
|---|---|
| Orders | Filter 1,000 orders, or clear the day and add your own |
| Chance | Tap any of 126 products and see its chance |
| Basics | Open orders, build an event, take samples from 1,00,000 orders |
| Events | Pick two events and make them dependent, independent or exclusive |
| Axioms | Change the payment shares and try to break a rule |
| NOT | Set how often orders come late, then place orders |
| OR | Tap the parts of the circles and see the double count |
| AND | Fill a cart, compare dependent, independent and mutually exclusive events with rain, delay and payment, then send orders down a tree |
| GIVEN | Change the cart and watch the suggestions change |
| Bayes | Open bad reviews and guess which orders were late |
| Reviews | Type a review and watch Naive Bayes read it |
| Spam | Take Airtel-style calls and score the spam warning |
| Practice | 20 questions, formula finder, cheat sheet, all the Python |

## Run it on your computer

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000. There is nothing to install or build.

## Check the sums

```bash
node --test tests/
```

`tests/robot.js` runs in the browser console. It presses every button on a page: `await robot('or')`.

## Please note

This is a teaching project. It is not made by, connected to or endorsed by Zepto or any brand shown. All orders, prices, reviews and calls are made up. Photo credits and licences are in [credits.html](credits.html).
