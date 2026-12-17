# Vaelgrim, la Flamme du Néant — boss final d'Unsung Vale

| Fichier | Rôle |
|---|---|
| `vaelgrim_model.py` | Modèle Blender (armure, heaume, épaulières, cape, épée, éclats), squelette, poids, autel du grimoire |
| `vaelgrim_anim.py` | Poses (cinématique inverse) et 15 animations : Idle, Walk, Run, Intro, Combo, Spin, Thrust, Leap, Raise, Plant, Slash, Hit, Stagger, Phase, Death |
| `vaelgrim_build.py` | Construit tout, cuit l'occlusion ambiante, enregistre `vaelgrim.blend` et exporte `vaelgrim.glb` |
| `vaelgrim_portrait.py` | Rendu du portrait du menu (`vaelgrim_portrait.webp`) |
| `vaelgrim.js` | Le module du jeu : chargeur GLB, shaders, flammes, arène, IA, phases, grimoire, menus |
| `inject.py` | Intègre GLB + portrait + script dans `vale/index.html` (bloc `VAELGRIM:BEGIN/END`) |

Reconstruire après une modification :

```
pip install bpy            # Blender 5.x en module Python
python3 vale/boss/vaelgrim_build.py
python3 vale/boss/vaelgrim_portrait.py
python3 vale/boss/inject.py
```
