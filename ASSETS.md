# Assets and licences

Every file under `assets/`, and every model fetched at first run, needs a row here (ADR-0006).
`make check-assets` fails when one is missing. Licences marked *unverified* must be confirmed
before the file is committed (card MP3D-2).

| Path or source | What | Licence | URL | Verified |
|---|---|---|---|---|
| assets/avatars/CesiumMan.glb | Rigged, textured walking man (V1 smoke avatar). Attribution: © 2017 Cesium, via KhronosGroup/glTF-Sample-Assets. Contains a non-copyrightable Cesium logo mark. | CC-BY-4.0 | https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/CesiumMan | 2026-11-22, from the model's README Legal section |
| rtmlib (Python package) | RTMPose/YOLOX inference wrapper | Apache-2.0 | https://github.com/Tau-J/rtmlib | 2026-11-22, repo licence and PyPI metadata |
| RTMPose-s body7 and YOLOX-tiny humanart ONNX weights | Not committed. Downloaded by rtmlib at first run from download.openmmlab.com into `models/` (gitignored) | MMPose and YOLOX code are Apache-2.0. **Training-data terms of the Body7 mix and HumanArt were not audited**, so treat redistribution of the weights as unverified | https://github.com/open-mmlab/mmpose/tree/main/projects/rtmpose | partial: code licence only |
| onnxruntime, opencv-python | Inference and image ops (runtime dependencies) | MIT, Apache-2.0 (and bundled FFmpeg LGPL in opencv wheels) | PyPI | 2026-11-22, upstream metadata |
| three, vite, vitest, typescript | App dependencies | MIT, MIT, MIT, Apache-2.0 | npm | 2026-11-22, npm metadata |
| tone (Tone.js) | Web Audio synthesis for the proximity tones | MIT | https://github.com/Tonejs/Tone.js | 2026-12-07, npm metadata |
| assets/avatars/superhero_male/Superhero_Male_FullBody.gltf | Quaternius Universal Base Characters [Standard], male character (mesh, rig, materials). Two normal-map URIs repointed to the pack's `T_Hair_1_Normal.png` and `T_Eye_Normal.png`, which the glTF named differently. | CC0-1.0 | https://quaternius.com/packs/universalbasecharacters.html | 2026-12-05, from the pack's `License_Standard.txt` |
| assets/avatars/superhero_male/Superhero_Male_FullBody.bin | Geometry buffer for the glTF above, unchanged. | CC0-1.0 | https://quaternius.com/packs/universalbasecharacters.html | 2026-12-05, from the pack's `License_Standard.txt` |
| assets/avatars/superhero_male/T_Superhero_Male_Dark.png | Body base colour, downscaled to 1024 px. | CC0-1.0 | https://quaternius.com/packs/universalbasecharacters.html | 2026-12-05, from the pack's `License_Standard.txt` |
| assets/avatars/superhero_male/T_Superhero_Male_Normal.png | Body normal map, downscaled to 1024 px. | CC0-1.0 | https://quaternius.com/packs/universalbasecharacters.html | 2026-12-05, from the pack's `License_Standard.txt` |
| assets/avatars/superhero_male/T_Superhero_Male_Roughness.png | Body roughness map, downscaled to 1024 px. | CC0-1.0 | https://quaternius.com/packs/universalbasecharacters.html | 2026-12-05, from the pack's `License_Standard.txt` |
| assets/avatars/superhero_male/T_Hair_1_BaseColor.png | Hair base colour, downscaled to 1024 px. | CC0-1.0 | https://quaternius.com/packs/universalbasecharacters.html | 2026-12-05, from the pack's `License_Standard.txt` |
| assets/avatars/superhero_male/T_Hair_1_Normal_png.png | Hair normal map (from `T_Hair_1_Normal.png`), downscaled to 1024 px. | CC0-1.0 | https://quaternius.com/packs/universalbasecharacters.html | 2026-12-05, from the pack's `License_Standard.txt` |
| assets/avatars/superhero_male/T_Eye_Brown.png | Eye base colour, downscaled to 256 px. | CC0-1.0 | https://quaternius.com/packs/universalbasecharacters.html | 2026-12-05, from the pack's `License_Standard.txt` |
| assets/avatars/superhero_male/T_Eye_Normal_png.png | Eye normal map (from `T_Eye_Normal.png`), downscaled to 256 px. | CC0-1.0 | https://quaternius.com/packs/universalbasecharacters.html | 2026-12-05, from the pack's `License_Standard.txt` |
| assets/avatars/UAL1_Standard.glb | Quaternius Universal Animation Library [Standard]: 43 clips on the same 65-joint rig (root motion off). Used for `Walk_Loop`; its mannequin mesh is not rendered. | CC0-1.0 | https://quaternius.com/packs/universalanimationlibrary.html | 2026-12-05, from the pack's `License.txt` |
| assets/avatars/UAL1_LICENSE.txt | Licence text shipped with the Animation Library | CC0-1.0 | https://quaternius.com/packs/universalanimationlibrary.html | 2026-12-05 |
| tests/fixtures/frames/ (cam0-2, 10 frames each) | JPEG renders of the sim (Quaternius Superhero Male + Walk_Loop, see rows above) from a headless scenario run, used by the determinism test | CC0-1.0 | https://quaternius.com/packs/universalbasecharacters.html | 2026-12-07, derived from CC0 assets only |
