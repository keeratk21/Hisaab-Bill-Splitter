# Hisaab: bill splitter

Split expenses with friends and see who should pay whom.

[Try it live](https://keeratk21.github.io/Hisaab-Bill-Splitter/)

## Preview

![Hisaab Website](hisaab-screenshot.png)

## Features
- Add and remove friends and expenses
- Split each expense between selected friends
- Get a simple list of payments to settle up
- Keep your data after refreshing the page
- Beige and purple 3D design that fits mobile screens

## Built with
- HTML
- CSS
- JavaScript
- localStorage

## How to use
1. Add your friends.
2. Enter what was paid for, the amount and who paid.
3. Tick the friends sharing the cost and click **Add expense**.
4. Check **Settle up** to see who pays whom.

## How it works
Each person's balance is the amount they paid minus their share. A greedy algorithm then matches the person who owes the most with the person who is owed the most, until everyone is settled. Money is calculated in paise to avoid decimal errors.

## Run locally
Download or clone this repository and open `index.html` in a browser.

## Limitations
- Expenses can only be split equally.
- Data is saved only in the browser you use.