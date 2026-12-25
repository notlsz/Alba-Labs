# Alba

The Alba website: AI to end Alzheimer's.

It's a static site with no framework and nothing to install. The trees are real human neurons, drawn live in WebGL.

## Run it

```
python3 -m http.server 8000 -d public
```

Then open http://localhost:8000. If you open `public/index.html` directly, you get still pictures instead of the live scenes.

## Change it

Edit `src/`, run `python3 build.py`, and commit both folders. `public/` is the finished site, ready for any static host.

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
