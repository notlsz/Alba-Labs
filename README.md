# Alba

The Alba website: AI to end Alzheimer's.

See it live: https://notlsz.github.io/Alba-Labs/

It's a static site with no framework and nothing to install. The trees are real human neurons, drawn live in WebGL.

## Run it

```
python3 -m http.server 8000 -d docs
```

Then open http://localhost:8000. If you open `docs/index.html` directly, you get still pictures instead of the live scenes.

## Change it

Edit `src/`, run `python3 build.py`, then commit and push both folders. `docs/` is the finished site. GitHub Pages serves it, so a push to `main` updates the live address.

If the site moves to its own domain, change `SITE` at the top of `build.py` and build again. That updates the link preview and the `docs/CNAME` file GitHub Pages reads.

| In `src/` | What it holds |
|---|---|
| `page.html` | The words on every page |
| `style.css` | The design |
| `forest.js` | The 3D engine: trees, leaves, sun and synapse |
| `stage.js` | The opening, the long story and the ending |
| `scenes.js` | Headlines, section edges, program pictures, the branch of discoveries |
| `neuron-ui.js`, `neuron.js` | The neuron you can fire, and its physics |
| `app.js` | Menu, pages, research library, memory network and form |
| `library.py` | The 69 discoveries, each with its source |

`type/` makes the two typefaces. You only need it to change the letters.

## Credits

- The seven neurons come from the [Allen Cell Types Database](https://celltypes.brain-map.org/), Allen Institute for Brain Science.
- Both typefaces are cut from [Onest](https://github.com/simpals/onest), under the SIL Open Font License in `src/fonts/OFL.txt`.
- The Research page links every discovery to its source. The institutions it names are where that work was done. None is a partner, sponsor or collaborator of Alba.
