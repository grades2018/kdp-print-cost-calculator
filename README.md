# KDP Paperback Printing Cost and Royalty Calculator

Free, single-page browser tool that estimates the Amazon KDP printing cost of a paperback, your royalty per sale and the minimum list price KDP will accept, for each Amazon marketplace.

**Live tool:** https://grades2018.github.io/kdp-print-cost-calculator/

## Features

- All KDP paperback marketplaces: Amazon.com, .co.uk, .de/.fr/.es/.it/.nl/.ie/.com.be, .ca, .com.au, .co.jp, .pl, .se
- Black ink on white or cream paper, black ink on groundwood paper, standard color and premium color
- Regular and large trim sizes (large = wider than 6.12 in or taller than 9 in)
- Royalty per sale with the correct 50% or 60% rate band for the list price
- Minimum list price, including the gap just below the 60% band
- Warnings for page limits, ink types a marketplace does not offer, and prices outside the KDP range
- No build step, no dependencies, nothing is uploaded

## How the numbers work

- Printing cost = fixed cost + page count x per-page cost, from the KDP help page [Paperback Printing Cost](https://kdp.amazon.com/en_US/help/topic/G201834340). Short books pay only a fixed cost: black ink up to 110 pages (108 on Amazon.com.au), groundwood up to 112 pages, premium color up to 40 pages.
- Royalty = rate x list price - printing cost. The rate is 50% at or below the band limit (for example 9.98 USD) and 60% at or above the next price (9.99 USD), per the KDP help page [Paperback Royalty](https://kdp.amazon.com/en_US/help/topic/G201834330).
- Minimum list price = printing cost / royalty rate, using whichever band that price lands in.
- The tests reproduce every worked example on those two KDP pages (for example 300 black ink pages on Amazon.com cost 4.60 USD, and a 15 USD, 333-page book earns 4.00 USD).
- Rates checked on 2026-11-29. KDP changes them from time to time, so confirm with KDP's own calculator before publishing. Expanded Distribution and hardcover are not covered.

## Run locally

Open `index.html` in a browser. To run the tests (Node 18+):

```sh
npm test
```

The calculation logic lives in [`calc.js`](calc.js) and works in Node or the browser.

## Need the manuscript first?

[ImagineYourBook](https://www.imagineyourbook.com/) plans and drafts a complete book from your idea (5,000 to 120,000 words, with a cover, exported as Word, EPUB or Markdown). $0 7-day trial with a card, then $24.99/month unless you cancel. This tool is made by the ImagineYourBook team.

If this tool is useful to you, a star helps other writers find it.

## See also

- [KDP Metadata Checker](https://github.com/grades2018/kdp-metadata-checker): check title, keywords and description against KDP rules
- [Book Page Count and KDP Spine Estimator](https://github.com/grades2018/book-page-count-estimator)
- [Awesome KDP AI Tools](https://github.com/grades2018/awesome-kdp-ai-tools)
- [Awesome Lists for Writers](https://github.com/grades2018/awesome-lists-for-writers)

## License

MIT. Not affiliated with Amazon or Kindle Direct Publishing.
