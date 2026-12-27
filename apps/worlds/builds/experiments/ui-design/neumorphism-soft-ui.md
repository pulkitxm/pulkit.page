# Neumorphism Soft UI

Everything on this page looks pressed from one sheet of cool grey clay. SOFTFORM is an invented soft UI kit, and the page explains its four depth states before letting you try real controls. A violet accent marks the few things that need attention.

## How it works

Each surface has the same background colour as the page. Shape comes from two shadows: a darker one to the bottom right and a white one to the top left. Raised, inset, deep inset and nested states are all versions of that pair, stored as custom properties. The shadow colours are saved as bare RGB values, so dark mode only has to change a few variables.

The slider is hand-built. It turns the pointer position into a value from 0 to 100, then sets the fill width, the thumb position and `aria-valuenow` together. The hero art is a set of nested circles that alternate raised and sunken.

## Details to look for

- Toggle the theme: your choice is saved in `localStorage` for the next visit.
- Move the slider with the arrow keys, and hold Shift for steps of 10.
- Hover the hero rings and the icon in the middle turns half a circle.
- Type a bad email in the signup form to see the inline error, which clears as you type.
