# Instruments' files, and where they are from

Real files published with papers, each cut to a few rows of its table (headers and logs whole) by `file_fixtures.py --cut`; people's
names in the paths they hold are replaced by *user*. Zenodo record, authors' title, licence:

| File | Instrument | Zenodo record | Licence |
|---|---|---|---|
| `bwtek-raman.txt` | B&W Tek i-Raman (BWSpec) | [11143059](https://zenodo.org/records/11143059), Dataset for Direct comparison of different protocols to obtain Surface enhanced Raman spectra | CC BY 4.0 |
| `cary-uvvis.csv` | Agilent Cary 500 | [4405209](https://zenodo.org/records/4405209), Thiosulfonylation of Unactivated Alkenes with Visible-Light Organic Photocatalysis | CC BY 4.0 |
| `cary-eclipse.csv` | Agilent Cary Eclipse (its first four samples) | [7684265](https://zenodo.org/records/7684265), Transition metal-free approach for late-stage benzylic C(sp3)–H etherifications and esterifications | CC BY 4.0 |
| `rigaku.ras`, `rigaku.asc` | Rigaku SmartLab, one measurement saved both ways | [16990523](https://zenodo.org/records/16990523), Data for: Spin Seebeck Effect in Correlated Antiferromagnetic V2O3 | CC BY 4.0 |
| `bruker.uxd` | Bruker D8 | [21018471](https://zenodo.org/records/21018471), Dataset for Unraveling Oxygen Transport and Defect Chemistry in Pr and Gd co-doped ceria | CC BY 4.0 |
| `bruker.xy` | Bruker | [18522088](https://zenodo.org/records/18522088), Raw powder X-ray diffraction (XRD) data for GCN, CdO, In2O3 | CC BY 4.0 |
| `witec-information.txt` | WITec | [4629592](https://zenodo.org/records/4629592), Dataset for Journal of Applied Physics 129, 184503 (2021) | CC BY 4.0 |
| `gamry.dta`, `particle-sizer.csv` | Gamry Interface 1010; Otsuka | [7245929](https://zenodo.org/records/7245929), Revealing the role of ionic liquids in promoting fuel cell catalysts reactivity and durability | CC0 |
| `biologic.mpt` | BioLogic SP-200 | [8400221](https://zenodo.org/records/8400221), EC-MS data accompanying the EC-MS quantification tutorial | CC BY 4.0 |
| `labram-notes.txt` | Horiba LabRAM HR | [13860127](https://zenodo.org/records/13860127), Raman spectra of rhenium heptoxide Re2O7 and its water adducts | CC BY 4.0 |
| `labspec.txt` | Horiba LabSpec | [21444274](https://zenodo.org/records/21444274), raman2origin | MIT |
| `heka.asc` | HEKA PATCHMASTER | [6780029](https://zenodo.org/records/6780029), Bridging the gap between single nanoparticle imaging and global electrochemical response | CC BY 4.0 |
| `origin-tiers.txt`, `origin-tiers-2.txt` | OriginLab Origin | [4749662](https://zenodo.org/records/4749662), Epitaxial LaMnO3 films with remarkably fast oxygen transport properties | CC BY 4.0 |
| `reflectance-tiers.csv` | a reflectance spectrometer | [23552665](https://zenodo.org/records/23552665), TiO2 prepared with Passiflora edulis peel extracts | CC BY 4.0 |
| `spectrasuite-times.txt` | Ocean Optics SpectraSuite, high-speed acquisition (its first eight times) | [24013600](https://zenodo.org/records/24013600), USB4000 Calibration | MIT |

`si-raman/` holds the silicon Raman line of silicon nanoparticles at eight temperatures, from Zenodo record [22792711](https://zenodo.org/records/22792711) (CC BY 4.0), each file cut to its
wavenumbers and the spectrum at 10.1 mW by `loopfit_fixtures.py --cut`.

`made/` holds files written by `file_fixtures.py` in their makers' forms, from the fields they must give back.
