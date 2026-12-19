<p align="center">
  <img src="docs/images/banner.jpg" alt="Wardrobe: build outfits from the clothing notes in your Obsidian vault" width="100%">
</p>

<div align="center">

![Obsidian Downloads](https://img.shields.io/badge/dynamic/json?logo=obsidian&color=%23483699&label=downloads&query=%24%5B%22wardrobe%22%5D.downloads&url=https%3A%2F%2Fraw.githubusercontent.com%2Fobsidianmd%2Fobsidian-releases%2Fmaster%2Fcommunity-plugin-stats.json) ![latest download](https://img.shields.io/github/downloads/JohnMcAnearney/Wardrobe/latest/total?style=plastic) ![Works on desktop and mobile](https://img.shields.io/badge/desktop%20%26%20mobile-supported-8a6ff5)

</div>

**Wardrobe turns your clothing notes into a swipeable outfit builder.** Give each piece of clothing a note with a photo, then swipe through your hats, jackets, tops, trousers and shoes to put an outfit together. Save it, and you get a Markdown note with the pictures in order, ready to link, tag or plan around.

<p align="center">
  <img src="docs/images/demo.gif" alt="Swiping through rows, keeping a scarf and a cap, naming the outfit and saving it" width="800">
</p>

## Why Wardrobe ✨

- 👕 **Your notes, your rules.** It reads the front matter you already use. Pick which properties hold the image, the category and the type.
- 🎠 **Swipe to choose.** Every layer is a snapping carousel. The centred piece is your pick, and tapping it opens its note.
- 🔎 **Search every row.** Type part of a name to jump straight to a piece.
- ➕ **More than one per row.** Keep a scarf *and* a cap with **Add another**.
- 🧱 **Your own layers.** Add rows like Socks or Accessories, then drag or nudge them into the order you dress in.
- 📝 **Outfits as notes.** Each outfit saves as Markdown with image embeds, using the default layout or your own template.
- 🧹 **Quick tidy up.** Pieces with no type get gathered in one place so you can sort them into rows in a click.
- 📱 **Desktop and mobile.** Touch, mouse and keyboard all work, in light and dark themes.
- 🔒 **Private.** Everything stays in your vault. No accounts, no network requests, no AI service.

<p align="center">
  <img src="docs/images/desktop-dark.png" alt="The Wardrobe view on desktop in the dark theme, with a wax jacket and navy jumper picked" width="68%">
  &nbsp;
  <img src="docs/images/mobile-light.png" alt="The Wardrobe view on a phone in the light theme" width="24%">
</p>

## Quick start 🚀

1. **Install it.** In Obsidian, open **Settings → Community plugins → Browse**, search for **Wardrobe** and select **Install**, then **Enable**.
2. **Add a clothing note.** Create one note per piece, with a link to its photo:

   ```yaml
   ---
   categories:
     - "[[Clothing]]"
   type: Tops
   image: "[[Assets/white-shirt.png]]"
   ---
   ```

3. **Open the wardrobe.** Select the 👕 shirt icon in the ribbon, or run **Wardrobe: Open** from the command palette.

The image must exist in your vault. Use its full vault path if two images share a filename. Notes inside your template folder are left out of the wardrobe.

## Building an outfit 👗

- **Swipe or scroll** along a row to centre a piece. The centred piece is your pick for that row.
- **Tap the centred piece** to open its clothing note in a new tab. Tapping any other piece centres it first, and swiping never opens a note.
- **Choose None** to leave a row out.
- **Search a row** to find a piece without scrolling. Type part of its name, such as `navy cord`, and the row shows only the pieces that match, with the first one centred. Clear the box or press Esc to see the whole row again. Your picks stay put while you search.
- **Keyboard:** focus a piece and use the ← and → arrow keys.

### More than one piece in a row

<p align="center">
  <img src="docs/images/multi-pick.png" alt="An Accessories row with a kept scarf and a centred cap, both ticked, shown as chips above the row" width="720">
</p>

Centre a piece and select **Add another** to keep it, then swipe to the next one. Every piece that will be saved gets a tick, both the kept ones and the centred one, and each also shows as a chip above the row. To drop a kept piece, select the × on its chip, or select **Added** while it is centred. Swipe to **None** if you only want the kept pieces.

In the saved note, a row's kept pieces come first in the order you added them, followed by the centred piece.

### Layers

The default rows are **Hats, Jackets, Tops, Trousers and Shoes**. Use **Add layer** at the bottom of **Build your outfit** to add more, such as Socks or Accessories. You can also replace them entirely: the screenshots above use Outer, Mid, Base, Lower, Footwear and Accessories.

- Reorder rows by dragging the handle (desktop) or with the up and down buttons (everywhere, including the keyboard).
- The order is remembered, and it is also the order the pictures appear in your saved outfit.
- Removing a row never deletes or edits your clothing notes.

A note joins the row whose name matches its type property, ignoring case. Common words work too, so `jacket` or `coat` go to Jackets, `jeans` to Trousers and `trainers` to Shoes.

## Saving outfits 💾

<p align="center">
  <img src="docs/images/save-outfit.png" alt="The bottom of the Wardrobe view, with outfit notes and the Save outfit button" width="720">
</p>

1. Pick at least one piece.
2. Give the outfit a unique name. It becomes the filename.
3. Optionally choose a template and add notes, such as the occasion or a styling idea.
4. Select **Save outfit**.

The note goes to your outfit folder (`Outfits` by default) and opens in a new tab. Existing notes are never overwritten. A saved outfit looks like this:

```markdown
---
# …properties from your template…
created: 2026-12-14
---

## Pieces

![[Attachments/Navy-Wax-Barbour-Jacket.png]]

![[Attachments/Cos-Navy-Jumper-Regular_Fit.png]]

![[Attachments/Navy-Grey-Blue-Plaid_Wool-Scarf.png]]

## Notes

Cold morning, warm afternoon. Jacket comes off at lunch.
```

### Templates

Choose **Default clothing template**, or any Markdown file in your template folder. Wardrobe keeps your template's properties and text, fills `{{date}}` and `{{notes}}`, and puts the pictures under a `## Pieces` heading, adding the heading if your template doesn't have one.

Image embeds link to the image files rather than the clothing notes, so they don't create backlinks to the clothing notes. Add links to the clothing notes yourself if you want those connections in the graph.

## Organise clothing 🧹

Notes with an empty or unrecognised type appear under **Organise clothing** at the bottom of the view. Choose a row for each one, and Wardrobe writes it to the note's type property for you. Pieces from a row you removed show up here too, ready to be reassigned.

Select **Refresh** (↻) after changing settings, or after editing notes, images or templates outside the wardrobe.

## Settings ⚙️

In **Settings → Wardrobe**, match the plugin to the properties your notes already use:

| Setting | Default | What it does | Required |
| --- | --- | --- | :---: |
| Image property | `image` | A single wiki link to the item's image in this vault | ✅ |
| Note filter property | `categories` | The property checked to decide whether a note is clothing | ✅ |
| Note filter value | `[[Clothing]]` | The value it must contain, on its own or in a list | ✅ |
| Type property | `type` | Decides which row the item appears in | ✅ |
| Outfit destination folder | `Outfits` | Where outfits are saved. Leave blank for the vault root | |
| Template folder | `Templates` | Folder holding your Markdown templates | |

Property names must match your notes exactly. Filter values and row names ignore case, and both wiki links and plain text work as filter values.

## Privacy and compatibility 🔒

Wardrobe runs entirely inside your vault. It makes no network requests and needs no account or AI service. Settings are stored in the plugin's local data.

Requires Obsidian 1.7.2 or later, on desktop and mobile.

<sub>The screenshots show real pieces from the author's own wardrobe.</sub>

Licensed under [GPL-3.0-only](LICENSE).
