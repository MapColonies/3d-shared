# Changelog

## [2.0.0](https://github.com/MapColonies/3d-shared/compare/v1.1.0...v2.0.0) (2026-12-27)


### ⚠ BREAKING CHANGES

* move each stage's input from the task data to the stage data (MAPCO-11579) ([#53](https://github.com/MapColonies/3d-shared/issues/53))
* add tilesVersion, the 3D Tiles version of the model, to the record (MAPCO-12757) ([#46](https://github.com/MapColonies/3d-shared/issues/46))
* define every metadata field once and take each field from its source (MAPCO-11579) ([#43](https://github.com/MapColonies/3d-shared/issues/43))
* add the 3D Jobnik contract (MAPCO-11579) ([#34](https://github.com/MapColonies/3d-shared/issues/34))
* remove the tileset helpers from 3d-shared (MAPCO-11579) ([#33](https://github.com/MapColonies/3d-shared/issues/33))

### Features

* add the 3D Jobnik contract (MAPCO-11579) ([#34](https://github.com/MapColonies/3d-shared/issues/34)) ([2d5536e](https://github.com/MapColonies/3d-shared/commit/2d5536e45f87e5779bfbe0019b4408e19e0967bf))
* add the 3D v2 catalog record schemas and their OpenAPI yaml (MAPCO-11579) ([#37](https://github.com/MapColonies/3d-shared/issues/37)) ([88328b6](https://github.com/MapColonies/3d-shared/commit/88328b6a93baa8c5a86810c0391de3c0298a8e14))
* add tilesVersion, the 3D Tiles version of the model, to the record (MAPCO-12757) ([#46](https://github.com/MapColonies/3d-shared/issues/46)) ([0d4088b](https://github.com/MapColonies/3d-shared/commit/0d4088b8cea7b36665e324b887be5b2dd03faf08))
* define every metadata field once and take each field from its source (MAPCO-11579) ([#43](https://github.com/MapColonies/3d-shared/issues/43)) ([b59b644](https://github.com/MapColonies/3d-shared/commit/b59b6445de9a8352252089db8ab552f54122d417))
* let a ShapeMetadata part footprint be a Polygon or a MultiPolygon (MAPCO-11579) ([#50](https://github.com/MapColonies/3d-shared/issues/50)) ([6f98403](https://github.com/MapColonies/3d-shared/commit/6f9840363cf3a853c8dc21ee81abac7b7a373e6a))
* move each stage's input from the task data to the stage data (MAPCO-11579) ([#53](https://github.com/MapColonies/3d-shared/issues/53)) ([766a52f](https://github.com/MapColonies/3d-shared/commit/766a52fd71f1553dedee83d5153a240a44e64090))
* remove the tileset helpers from 3d-shared (MAPCO-11579) ([#33](https://github.com/MapColonies/3d-shared/issues/33)) ([0f81fdb](https://github.com/MapColonies/3d-shared/commit/0f81fdb037197073c8c9e2108897a51e86f37c5d))


### Bug Fixes

* let ESM importers and vitest resolve the package (MAPCO-11579) ([#39](https://github.com/MapColonies/3d-shared/issues/39)) ([69825b1](https://github.com/MapColonies/3d-shared/commit/69825b1ae2489b6ea3b2b218b91994f619965f46))


### Dependency Updates

* update deps (MAPCO-11579) ([#49](https://github.com/MapColonies/3d-shared/issues/49)) ([68392f6](https://github.com/MapColonies/3d-shared/commit/68392f6d1d2cae1b3e1864805d9f13369fa12d07))


### Code Refactoring

* arrange the files to clear orientation  (MAPCO-11579) ([#42](https://github.com/MapColonies/3d-shared/issues/42)) ([2ce4cd2](https://github.com/MapColonies/3d-shared/commit/2ce4cd2ace38cb7bfbcc18176823635c811aae55))
* name the record id recordId in the jobs and tasks (MAPCO-11579) ([#48](https://github.com/MapColonies/3d-shared/issues/48)) ([4aae3a6](https://github.com/MapColonies/3d-shared/commit/4aae3a6a6223efeeb6d954ad9c471a897bbfb081))

## [1.1.0](https://github.com/MapColonies/3d-shared/compare/v1.0.0...v1.1.0) (2026-11-01)


### Features

* move the path and the shapefiles to the ingesitonPayload ((MAPCO-11589)) ([#29](https://github.com/MapColonies/3d-shared/issues/29)) ([b5276c2](https://github.com/MapColonies/3d-shared/commit/b5276c2f105a8f64bfbb45c701823a7bbde6206e))

## 1.0.0 (2026-10-26)

### Features

* Full shapefile metadata row extraction and schema validation
* 3D Core type definitions and schema validations
* 3D Ingestion Payload Definitions and Schema Validations
