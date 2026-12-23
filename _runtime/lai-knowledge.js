/* Learning Adventure Island — knowledge tokens, keys, Wonder Houses, passport, hero badge.
   Loaded on every page after support.js. Plain DOM, no React. */
(function () {
  if (window.LAIK) return;
  var A = {"hero_b0": "e5cd0ff9d4b2bc05d48af7a412cc649c.webp", "hero_b1": "944d260cbd35ea890264e39c55a9aeca.webp", "hero_b2": "a1ed0c86cb9734d5f4de15bf5aa75441.webp", "hero_b3": "3f6de9313f9b87eb12a8abe4cc8c825e.webp", "hero_b4": "2f4979c23659e7f9d13351d0552ede0e.webp", "hero_b5": "762fd11501da5684b474c253331df93a.webp", "hero_g0": "c1b4683e3f5d2e31f58fd8604886213c.webp", "hero_g1": "c55ecc55c423553b1e866521103e7d81.webp", "hero_g2": "fcdb13be611406ae50d7e3baeb8a38d9.webp", "hero_g3": "175b6b9e7141af1298d824e983709831.webp", "hero_g4": "5945612e7973b8baee859643b1a1f959.webp", "hero_g5": "c96a23d1584afcab76d7f66cfcef2c00.webp", "pet_puppy": "5a3047d4cb58578600d15d23ddde08b2.webp", "pet_kitten": "3b6191d910e9ee7dc290316e2abbce2a.webp", "pet_bunny": "09f9ec45889793418f296c653ed0098b.webp", "pet_dino": "127f6bc7e405bc87034b67b52fa5502d.webp", "pet_owl": "c7c79913a6675994237f887e9dac78d2.webp", "pet_robot": "d64cc8639f8d4fca0b488d257a452cca.webp", "hat_cap": "3eba1172f3297099409ca4922120743d.webp", "hat_crown": "445e49491a5ff1a7b3ec01856c56e3be.webp", "hat_flowers": "5d09255128c11252f832ba72b647131c.webp", "hat_explorer": "e5ef7ea62ffc56d7a7cc7f5d3352e510.webp", "hat_beanie": "52ed93d4c5725378f49d47e09b9df7dd.webp", "hat_wizard": "5ddcf2ca7d3555d3e158c2ee624005b7.webp", "token": "4c6d4e1d375a81491ef3729110414680.webp", "key": "2265475820f126b2ac014eb19d131bb1.webp", "house_locked": "f00d6b698cc93154453de26571414b07.webp", "house_open": "eec41067f2d0850a495be62e1401ed5c.webp", "pedestal": "e23a09179adb49f0fdab5e09ebaf206e.webp", "chest": "ccc5962522a29cda5fb530d213d8e2b5.webp", "passport": "2627e7ece082ea71259628e48061ff76.webp", "sparkle": "501d7fd6ae5b667b94c737a9dfeef971.webp", "sun_happy": "c1ac975a6082093737b4559240b7121e.webp", "sun_surprised": "7ff664aaf582d5ce6f4ef2be7ecc4101.webp", "sun_cheer": "b4198742424cefb77ae75b67b9d3e6d2.webp", "sun_curious": "786a77abb0de4f9e1c41f08ff630739d.webp", "beam_fly": "fd3c56bd330a5087bc02033f163e6fba.webp", "beam_joy": "9125052a733f39d91d089cc2746122a4.webp", "rocket": "0ddee8ce0bdb44fc02e8adcc711bdcf9.webp", "ast1": "ea5a07cec9b2b78e580242c03bf5acc4.webp", "ast2": "3f5c88ecb339bbe6237c1a0f0baa17de.webp", "ast3": "58e20898fa3b02721cdf57a3db543a81.webp", "comet": "8499d331bc7673c4f68dcd93a0ba0e14.webp", "ring": "73b1cfc27417db08708a16d197cd1deb.webp", "p_venus": "5a2c3e529b79b32c63f39e74061a8757.webp", "p_earth": "c9bf5cc3b39c100d7718738bb38785d2.webp", "p_moon": "a77c269364531360500717165e66bd75.webp", "p_mars": "4461378e7ff2fd438b10446c33b1e2c8.webp", "p_mercury": "fcc6b9e4f1fe97318f4ced3985b36d04.webp", "p_jupiter": "56db8e6aa74d3de47d825248d81075b5.webp", "p_saturn": "d620474cb11c1d43b0184e89b76000ab.webp", "orb": "8d67c58a8498103d7cf3830967531767.webp", "boost": "c469a7bb5a3c2a36c61939538d42f223.webp", "rover_side": "aa094efde295933b0014f8c517d38c33.webp", "rover_top": "086e679f4875c0442b90fa5ee42e7de3.webp", "rover_drill": "8e9d754896832b4ecabdbb3ceadfa407.webp", "rover_selfie": "8c0fc424fb86cf0bde5ca368e8d10743.webp", "parachute": "b3822e0086b7053c5273ddf95b00281a.webp", "skycrane": "517d1832c87debbab8e7d1c9cf414c80.webp", "heatshield": "183082c876b291280cd6aa1a3df962c0.webp", "laser": "1adcc87086f260e3135f31c6ea72c309.webp", "rock_sharp": "ac0a0f876202458efd78853a8463ae4e.webp", "sand": "c2a671842b6db9d40d29e4c2201bb06f.webp", "rock_pebbles": "94131df6fa54451782af64e5ba461a7c.webp", "rock_mudstone": "16fc208865ccb343b8b02b5c9283a620.webp", "rock_plain": "362881f650829a952ed9ad7447c3f5b4.webp", "drillhole": "829f04de4f3a041edc2fa66f96175011.webp", "dustdevil": "6aa433ed4e028e928a42bb58caf1ff34.webp", "dish": "f34b2a1e3cbaa5d60d2e560e9da0f90d.webp", "earth_small": "bdb28dc83b522a55d1af04d5aa1376d2.webp", "pin": "1ae98fd08c831caab7e24fe0aed5bedb.webp", "signal": "69f14d098dfbfecc7bc1bf282ef61463.webp", "chip": "c38f25a1e39cc4a5d666404798ee052f.webp", "w_piggy": "5ebd0607da3e9c65482b5468a97060ff.webp", "w_can": "e022cc9b020c612ff0824f8ce2fd67cf.webp", "w_bike": "c45e44f96ba0e4e7daa753d4c0168181.webp", "w_heart": "b009a0425cc9260d845bf7b19dd57280.webp", "w_bone": "040d9d8528131f144ca7d4658e154879.webp", "w_cell": "a919c9ae2280448947bc7d7a7e4d4202.webp", "w_brain": "733375c5d1cc84e4135396a31355afd7.webp", "w_neuron": "08c2e9c859ceb7d407a1dbd63614364a.webp", "w_moonpillow": "787c6ba4e78e5b7b2846f904be71b847.webp", "w_footprint": "a1b020b8cbd3ba45eadcce9b36f22e43.webp", "w_saturnbath": "5c6da44ed3863a5adcca9fb63753421b.webp", "w_sunearths": "a9252d03511f2e1c51b2a35303031e21.webp", "w_globe": "9f5b7c817950ad15efdbd7793bd43499.webp", "w_everest": "93e9635b84d4ed514d53b3e349ba5d0a.webp", "w_compass": "9f4f7b27b3807d0ecb78fbe487c3a538.webp", "w_drum": "d4b9875e6955fbefb306a6f471299ad0.webp", "w_piano": "176f7b08c84496c14baaceb275cf61d2.webp", "w_whale": "e79dd659a5c0aac75ce067efc943062f.webp", "w_trex": "42afb848db2abba0c0884a78f66822e7.webp", "w_pyramid": "411b6536a61bc847aafc391823bcf629.webp", "w_amber": "007701b86c7b53d2f06dbb8f5e86c85d.webp", "w_bee": "6908c41f80a53cc9ce2e344e67a91bcb.webp", "w_sunflower": "7655d056e89d79399e5bde0da2548092.webp", "w_rings": "0b72e76ee6c4a57a9a5b961023fa88cf.webp", "room_hometown": "5d62a4ce93751cc3cdf7b68052243b18.webp", "room_heartbeat": "e5c761a80481e8aa9394db7cbd16cefd.webp", "room_brainworks": "75c6e27591b22290f2f0014546984a1f.webp", "room_stargazer": "69f09a9d8816a83cf5a8380889a86fa4.webp", "room_compass": "7bed1ec77b3590240deb84368b6de697.webp", "room_melody": "9761ce4bb21a35e25fe9c6773b4a9bcf.webp", "room_longago": "c077a5832789e447f4630eb4c02deb51.webp", "room_sprout": "75620044da2619524cf045dac67a942c.webp", "bg_space": "5179d6bcc6024625b4064d5eef0bc265.webp", "bg_gale": "aa909985429af1aede56078d3ca09b74.webp", "bg_top": "9ece7ea1e8b02e69179a5323f4b34452.webp", "bg_sunset": "e1e6e311183df14338a820fab59166df.webp"};
  var VO = {"en": {"k_tokens": ["aa89858cd6d2d28058f9dec3c6e76a32.mp3", 0, 2.03], "k_key": ["aa89858cd6d2d28058f9dec3c6e76a32.mp3", 2.188, 7.274], "k_island": ["aa89858cd6d2d28058f9dec3c6e76a32.mp3", 7.646, 11.25], "k_need": ["aa89858cd6d2d28058f9dec3c6e76a32.mp3", 11.603, 16.197], "k_unlock": ["aa89858cd6d2d28058f9dec3c6e76a32.mp3", 16.468, 18.651], "k_passport": ["aa89858cd6d2d28058f9dec3c6e76a32.mp3", 18.922, 26.236], "k_wonder": ["aa89858cd6d2d28058f9dec3c6e76a32.mp3", 26.561, 28.24], "k_intro": ["aa89858cd6d2d28058f9dec3c6e76a32.mp3", 28.486, 32.886], "k_all": ["aa89858cd6d2d28058f9dec3c6e76a32.mp3", 33.175, 37.007], "w_piggy": ["aa89858cd6d2d28058f9dec3c6e76a32.mp3", 37.326, 45.475], "w_can": ["aa89858cd6d2d28058f9dec3c6e76a32.mp3", 45.749, 51.383], "w_bike": ["aa89858cd6d2d28058f9dec3c6e76a32.mp3", 51.665, 58.417], "w_heart": ["aa89858cd6d2d28058f9dec3c6e76a32.mp3", 58.705, 64.502], "w_bone": ["aa89858cd6d2d28058f9dec3c6e76a32.mp3", 64.79, 72.589], "w_cell": ["aa89858cd6d2d28058f9dec3c6e76a32.mp3", 72.866, 78.633], "w_brain": ["aa89858cd6d2d28058f9dec3c6e76a32.mp3", 78.895, 84.941], "w_neuron": ["aa89858cd6d2d28058f9dec3c6e76a32.mp3", 85.194, 91.132], "w_moonpillow": ["aa89858cd6d2d28058f9dec3c6e76a32.mp3", 91.425, 97.68], "w_footprint": ["ae3b1751d38dfc0521f84e8d854f0449.mp3", 0, 6.612], "w_saturnbath": ["ae3b1751d38dfc0521f84e8d854f0449.mp3", 7.075, 13.29], "w_sunearths": ["ae3b1751d38dfc0521f84e8d854f0449.mp3", 13.565, 18.486], "w_globe": ["ae3b1751d38dfc0521f84e8d854f0449.mp3", 18.813, 24.332], "w_everest": ["ae3b1751d38dfc0521f84e8d854f0449.mp3", 24.665, 30.496], "w_compass": ["ae3b1751d38dfc0521f84e8d854f0449.mp3", 30.763, 35.526], "w_drum": ["ae3b1751d38dfc0521f84e8d854f0449.mp3", 35.818, 42.499], "w_piano": ["ae3b1751d38dfc0521f84e8d854f0449.mp3", 42.757, 48.475], "w_whale": ["ae3b1751d38dfc0521f84e8d854f0449.mp3", 48.768, 54.279], "w_trex": ["ae3b1751d38dfc0521f84e8d854f0449.mp3", 54.513, 57.586], "w_pyramid": ["ae3b1751d38dfc0521f84e8d854f0449.mp3", 57.817, 64.405], "w_amber": ["ae3b1751d38dfc0521f84e8d854f0449.mp3", 64.671, 71.352], "w_bee": ["ae3b1751d38dfc0521f84e8d854f0449.mp3", 71.629, 75.186], "w_sunflower": ["ae3b1751d38dfc0521f84e8d854f0449.mp3", 75.428, 79.767], "w_rings": ["ae3b1751d38dfc0521f84e8d854f0449.mp3", 80.035, 85.698], "h_who": ["ae3b1751d38dfc0521f84e8d854f0449.mp3", 85.97, 87.035], "h_hat": ["ae3b1751d38dfc0521f84e8d854f0449.mp3", 87.259, 90.21], "h_buddy": ["ae3b1751d38dfc0521f84e8d854f0449.mp3", 90.445, 91.98], "h_name": ["ae3b1751d38dfc0521f84e8d854f0449.mp3", 92.201, 93.361], "h_ready": ["ae3b1751d38dfc0521f84e8d854f0449.mp3", 93.635, 96.357]}, "uk": {"k_tokens": ["dccba1e227cf0f355d881ab83da95ffb.mp3", 0, 1.997], "k_key": ["dccba1e227cf0f355d881ab83da95ffb.mp3", 2.219, 7.658], "k_island": ["dccba1e227cf0f355d881ab83da95ffb.mp3", 7.939, 11.649], "k_need": ["dccba1e227cf0f355d881ab83da95ffb.mp3", 11.902, 16.937], "k_unlock": ["dccba1e227cf0f355d881ab83da95ffb.mp3", 17.137, 20.127], "k_passport": ["dccba1e227cf0f355d881ab83da95ffb.mp3", 20.346, 28.922], "k_wonder": ["dccba1e227cf0f355d881ab83da95ffb.mp3", 29.161, 30.598], "k_intro": ["dccba1e227cf0f355d881ab83da95ffb.mp3", 30.728, 35.631], "k_all": ["dccba1e227cf0f355d881ab83da95ffb.mp3", 35.895, 39.627], "w_piggy": ["dccba1e227cf0f355d881ab83da95ffb.mp3", 39.886, 48.657], "w_can": ["dccba1e227cf0f355d881ab83da95ffb.mp3", 48.936, 55.33], "w_bike": ["dccba1e227cf0f355d881ab83da95ffb.mp3", 55.56, 63.869], "w_heart": ["dccba1e227cf0f355d881ab83da95ffb.mp3", 64.13, 69.346], "w_bone": ["dccba1e227cf0f355d881ab83da95ffb.mp3", 69.622, 77.999], "w_cell": ["dccba1e227cf0f355d881ab83da95ffb.mp3", 78.256, 85.008], "w_brain": ["dccba1e227cf0f355d881ab83da95ffb.mp3", 85.263, 92.683], "w_neuron": ["dccba1e227cf0f355d881ab83da95ffb.mp3", 92.931, 99.27], "w_moonpillow": ["dccba1e227cf0f355d881ab83da95ffb.mp3", 99.523, 106.611], "w_footprint": ["af0d2a4cafbe42827b98afa8fe27bf61.mp3", 0, 6.862], "w_saturnbath": ["af0d2a4cafbe42827b98afa8fe27bf61.mp3", 7.209, 13.582], "w_sunearths": ["af0d2a4cafbe42827b98afa8fe27bf61.mp3", 13.868, 19.457], "w_globe": ["af0d2a4cafbe42827b98afa8fe27bf61.mp3", 19.827, 26.596], "w_everest": ["af0d2a4cafbe42827b98afa8fe27bf61.mp3", 26.926, 32.87], "w_compass": ["af0d2a4cafbe42827b98afa8fe27bf61.mp3", 33.245, 38.727], "w_drum": ["af0d2a4cafbe42827b98afa8fe27bf61.mp3", 39.03, 45.722], "w_piano": ["af0d2a4cafbe42827b98afa8fe27bf61.mp3", 46.041, 53.352], "w_whale": ["af0d2a4cafbe42827b98afa8fe27bf61.mp3", 53.656, 60.043], "w_trex": ["af0d2a4cafbe42827b98afa8fe27bf61.mp3", 60.309, 63.831], "w_pyramid": ["af0d2a4cafbe42827b98afa8fe27bf61.mp3", 64.116, 71.164], "w_amber": ["af0d2a4cafbe42827b98afa8fe27bf61.mp3", 71.447, 78.659], "w_bee": ["af0d2a4cafbe42827b98afa8fe27bf61.mp3", 78.913, 83.58], "w_sunflower": ["af0d2a4cafbe42827b98afa8fe27bf61.mp3", 83.831, 87.929], "w_rings": ["af0d2a4cafbe42827b98afa8fe27bf61.mp3", 88.209, 94.678], "h_who": ["af0d2a4cafbe42827b98afa8fe27bf61.mp3", 94.98, 96.742], "h_hat": ["af0d2a4cafbe42827b98afa8fe27bf61.mp3", 96.984, 100.54], "h_buddy": ["af0d2a4cafbe42827b98afa8fe27bf61.mp3", 100.826, 102.913], "h_name": ["af0d2a4cafbe42827b98afa8fe27bf61.mp3", 103.232, 104.85], "h_ready": ["af0d2a4cafbe42827b98afa8fe27bf61.mp3", 105.166, 108.719]}};
  (function () { var I = {"isl_longago": "06f5bd47895bac01984848a26e5a93d2.webp", "isl_numbers": "c78da7dad20247c7f098d47bc458145a.webp", "isl_brainworks": "701efc5826ef8958e326a4e27afde964.webp", "isl_melody": "38c70315db1569440ae31e314f80d7f7.webp", "isl_compass": "e202f301cc8443a8f34790a01e3a6732.webp", "isl_hometown": "2269d1f9353eaa432cb357a98993e721.webp", "isl_stargazer": "6e017442f129aba3c4e9aa8393359638.webp", "isl_fizzle": "55c2f34640109bdffe0145d2c9e28f44.webp", "isl_sprout": "344756dafc9ac40ed9f38564474fd1d1.webp", "isl_gearworks": "a61b7bc88ec7191b6e91d6cd3ab24ddc.webp", "isl_heartbeat": "d6c35fbc2c24b8055a4c81c2ce1495af.webp"}; for (var k in I) A[k] = I[k]; var FC = {"face_hero_b0": "e58256517582606e0bb654a442639b67.webp", "face_hero_b1": "249ce19a1184f84a18a773718ea6b2ad.webp", "face_hero_b2": "17e5d2a20a03c3e8e0591d4bcc88392d.webp", "face_hero_b3": "f87088b9a6b81742448a986d6a8554bc.webp", "face_hero_b4": "0e998943cb8b47b7f54cb49b98f79a2e.webp", "face_hero_b5": "7637e99068a95b30c06d64d688827d22.webp", "face_hero_g0": "7fdc4cd09e2a04b15345187e74d0cf20.webp", "face_hero_g1": "dc824cf951218c11eab5c72591616b68.webp", "face_hero_g2": "5033fc5137b1421e5cf1b7d6a87aa6b3.webp", "face_hero_g3": "0c3281ccd91bcd129afc0a1ff20518ca.webp", "face_hero_g4": "34bfdd5a2c5b2b354188e7e24f5e93e9.webp", "face_hero_g5": "08817d47b39a5dad3ea75509a3e3ae21.webp"}; for (var f in FC) A[f] = FC[f]; })();
  var asset = function (k) { return './assets/' + A[k]; };
  var ISL = [
    { id: 'hometown', en: 'Hometown', uk: 'Рідне містечко', town: 'HometownTown', games: ['FirehouseRescue', 'Shopkeeper', 'MorningRoutine', 'SortItOut', 'BikeSafety', 'KittyCare', 'KickIt', 'LemonadeStand'], house: 1, w: ['w_piggy', 'w_can', 'w_bike'] },
    { id: 'heartbeat', en: 'Heartbeat', uk: 'Серцебиття', town: 'HeartbeatTown', games: ['BalloonLungs', 'BodyGuards', 'BrushBattle', 'HeartbeatDrummer', 'RainbowPlateGarden', 'SneezeShield', 'GermDetectives', 'DoctorDetective', 'RedCellRush', 'XRayLab', 'PupilPeekaboo', 'BlinkPinball', 'HormonePost', 'ValveRally', 'AntibodyPop', 'BubbleBandit', 'ShadeBuilders', 'SkinStack', 'TootOrchestra', 'PoopExpress', 'CellFactory', 'BendyBeats', 'GreatFoodSlide', 'HiccupHop', 'ScabSquad'], house: 1, w: ['w_heart', 'w_bone', 'w_cell'] },
    { id: 'brainworks', en: 'Brainworks', uk: 'Думківці', town: 'BrainworksTown', alt: ['Brainworks'], games: ['AngerGym', 'BoredHouse', 'BrainBuilder', 'Coaster', 'DragonTell', 'FaceMaker', 'FearHouse', 'HabitTrain', 'JoyHouse', 'PressureCooker', 'SadHouse', 'WhosDriving', 'WordWorkshop', 'WorryHouse'], house: 1, w: ['w_brain', 'w_neuron', 'w_moonpillow'] },
    { id: 'stargazer', en: 'Stargazer', uk: 'Зорегляд', town: 'StargazerCity', games: ['RaceSunbeam', 'MarsRover', 'PlanetParade', 'SpinTheEarth', 'GravityHop'], house: 1, w: ['w_footprint', 'w_saturnbath', 'w_sunearths'] },
    { id: 'compass', en: 'Compass', uk: 'Компас', town: 'CompassTown', games: ['CompassSail'], house: 1, w: ['w_globe', 'w_everest', 'w_compass'] },
    { id: 'melody', en: 'Melody', uk: 'Мелодія', town: 'MelodyTown', games: ['ComposerLab', 'MelodyGames', 'PianoHall', 'SopilkaLighthouse', 'FluteTower', 'DrumStage', 'ViolinHouse', 'XylophoneStairs', 'GuitarHouse', 'TrumpetTower', 'EchoCave', 'DancePlaza', 'RecordingStudio', 'SingCafe', 'InstrumentWorkshop'], house: 1, w: ['w_drum', 'w_piano', 'w_whale'] },
    { id: 'longago', en: 'Long Ago', uk: 'Давнина', town: 'LongAgoTown', games: ['FossilDig'], house: 1, w: ['w_trex', 'w_pyramid', 'w_amber'] },
    { id: 'sprout', en: 'Sprout', uk: 'Паросток', town: 'SproutTown', games: ['SeedToFlower', 'BusyBees', 'CompostCrew', 'WaterCycle', 'FarmersYear', 'RootsToFruits', 'SafariPark', 'PondDetective', 'ColdTundra'], house: 1, w: ['w_bee', 'w_sunflower', 'w_rings'] },
    { id: 'numbers', en: 'Numbers', uk: 'Числа', games: ['CountBot'] },
    { id: 'gearworks', en: 'Gearworks', uk: 'Механіка', town: 'GearworksTown', games: ['GearUp'] },
    { id: 'fizzle', en: 'Fizzle', uk: 'Шипучка', games: ['SinkFloat'] }
  ];

  var HM = {"hero_b0": [0.3722, 0.5075, 0.8896, 0.0033], "hero_b1": [0.3589, 0.5031, 0.9628, 0.0033], "hero_b2": [0.3633, 0.4954, 0.9725, 0.0033], "hero_b3": [0.3622, 0.4862, 0.9356, 0.0033], "hero_b4": [0.3644, 0.4985, 0.9421, 0.0033], "hero_b5": [0.3833, 0.5174, 0.9478, 0.0033], "hero_g0": [0.4022, 0.4972, 0.768, 0.0011], "hero_g1": [0.42, 0.4934, 0.9709, 0.0], "hero_g2": [0.4, 0.4917, 0.7889, 0.0011], "hero_g3": [0.3844, 0.4942, 0.8728, 0.0011], "hero_g4": [0.3544, 0.5094, 0.8934, 0.0], "hero_g5": [0.41, 0.4851, 0.8184, 0.0]};
  var HATS = { hat_cap: [0.907, 0.15, 0.95], hat_crown: [0.889, 0.075, 0.6], hat_flowers: [0.755, 0.11, 0.88], hat_explorer: [0.84, 0.15, 1.0], hat_beanie: [1.015, 0.16, 0.95], hat_wizard: [1.019, 0.12, 0.9] };
  function hatStyle(hid, hat) {
    var m = HM[hid], d = HATS[hat]; if (!m || !d) return 'display:none';
    var wf = m[2] * d[2], left = m[1] - wf / 2, hFrac = wf * m[0] * d[0], top = m[3] + d[1] - hFrac;
    return 'position:absolute;left:' + (left * 100).toFixed(2) + '%;top:' + (top * 100).toFixed(2) + '%;width:' + (wf * 100).toFixed(2) + '%;height:auto;pointer-events:none';
  }
  function heroAR(hid) { var m = HM[hid]; return m ? m[0] : 0.37; }
  // Custom hero from Dress-up Island: a picture saved on this device (lai_hero_img) + its head metrics (lai_hero_meta).
  function customHero() {
    try { var d = localStorage.getItem('lai_hero_img'), m = JSON.parse(localStorage.getItem('lai_hero_meta') || 'null'); if (d && m) { A.hero_custom = 'custom'; HM.hero_custom = m; return d; } } catch (e) {}
    delete A.hero_custom; return null;
  }
  customHero();
  var assetFile = asset;
  asset = function (k) { if (k === 'hero_custom') return customHero() || assetFile('hero_b0'); return assetFile(k); };
  var PER_KEY = 10;
  var page = (location.pathname.split('/').pop() || 'index.html').replace(/\.dc\.html$/, '').replace(/\.html$/, '');
  if (page === '' || page === 'index') page = 'Main';
  var uk = function () { try { return localStorage.getItem('lai_lang') === 'uk'; } catch (e) { return false; } };
  var tr = function (en, u) { return uk() ? u : en; };
  var gameIsland = null, townIsland = null;
  ISL.forEach(function (i) { if (i.games.indexOf(page) >= 0) gameIsland = i; if (i.town === page || (i.alt && i.alt.indexOf(page) >= 0)) townIsland = i; });
  var isComponent = page === 'Kid' || page === 'PlaytimeSun';
  if (isComponent) return;

  // ---------- store ----------
  function load() {
    var s = null; try { s = JSON.parse(localStorage.getItem('lai_knowledge') || 'null'); } catch (e) {}
    if (!s || typeof s !== 'object') s = {};
    s.tokens = s.tokens | 0; s.games = s.games || {}; s.islands = s.islands || {}; s.open = s.open || {}; s.wonders = s.wonders || {};
    return s;
  }
  function save(s) { try { localStorage.setItem('lai_knowledge', JSON.stringify(s)); } catch (e) {} }
  function keysEarned(s) { return Math.floor(s.tokens / PER_KEY); }
  function keysUsed(s) { return Object.keys(s.open).length; }
  function keysFree(s) { return Math.max(0, keysEarned(s) - keysUsed(s)); }
  function hero() { try { var h = JSON.parse(localStorage.getItem('lai_hero') || 'null'); if (h) h.hat = null; return h; } catch (e) { return null; } }
  function faceCss(hid) { if (hid === 'hero_custom') { var f = null; try { f = localStorage.getItem('lai_hero_face'); } catch (e) {} if (f) return 'background-image:url(' + f + ');background-size:cover;background-position:50% 50%'; } if (A['face_' + hid]) return 'background-image:url(' + asset('face_' + hid) + ');background-size:cover;background-position:50% 50%'; return 'background-image:url(' + asset(hid) + ')'; }

  // ---------- voice (ElevenLabs takes, cut into clips) ----------
  var ac = null, bufs = {}, src = null, tok = 0;
  function acInit() { if (ac) return ac; try { var C = window.AudioContext || window.webkitAudioContext; if (C) ac = new C(); } catch (e) {} return ac; }
  function loadBuf(file) {
    if (!acInit()) return Promise.resolve(null);
    if (!bufs[file]) bufs[file] = fetch('./assets/' + file).then(function (r) { return r.arrayBuffer(); }).then(function (b) { return new Promise(function (res, rej) { ac.decodeAudioData(b, res, rej); }); }).catch(function () { return null; });
    return bufs[file];
  }
  function stop() { try { if (src) { src.onended = null; src.stop(); } } catch (e) {} src = null; }
  function say(key, cb) {
    var V = VO[uk() ? 'uk' : 'en'] || {}, seg = V[key]; var my = ++tok; stop();
    if (!seg) { if (cb) cb(); return; }
    loadBuf(seg[0]).then(function (buf) {
      if (my !== tok || !buf) { if (cb) cb(); return; }
      try { if (ac.state === 'suspended') ac.resume(); var s = ac.createBufferSource(); s.buffer = buf; s.connect(ac.destination); s.onended = function () { if (cb) cb(); }; s.start(0, seg[1], Math.max(0.05, seg[2] - seg[1])); src = s; } catch (e) { if (cb) cb(); }
    });
  }
  function chime(big) {
    if (!acInit()) return; try {
      if (ac.state === 'suspended') ac.resume();
      var notes = big ? [784, 988, 1175, 1568] : [988, 1319];
      notes.forEach(function (f, i) {
        var o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + i * 0.09;
        o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.16, t + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
        o.connect(g); g.connect(ac.destination); o.start(t); o.stop(t + 0.55);
      });
    } catch (e) {}
  }
  ['pointerdown', 'keydown'].forEach(function (ev) { window.addEventListener(ev, function () { acInit(); try { if (ac && ac.state === 'suspended') ac.resume(); } catch (e) {} }, { capture: true, passive: true }); });

  // ---------- styles ----------
  var css = '' +
    '.laik{font-family:Fredoka,Nunito,system-ui,sans-serif;color:#1E3A5F;-webkit-tap-highlight-color:transparent}' +
    '.laik-hud{position:fixed;left:14px;top:72px;z-index:55;display:flex;align-items:center;gap:6px;padding:5px 12px 5px 5px;border-radius:999px;background:rgba(255,255,255,.92);box-shadow:0 4px 14px rgba(30,58,95,.2);border:0;cursor:pointer;font-weight:600;font-size:17px}' +
    '.laik-hud img{width:30px;height:30px;object-fit:contain;display:block}' +
    '.laik-face{width:34px;height:34px;border-radius:50%;background:#E8F4FD center 6% / 150% auto no-repeat;box-shadow:inset 0 0 0 2px #fff}' +
    '.laik-bar{position:absolute;left:44px;right:12px;bottom:3px;height:4px;border-radius:4px;background:#E6EEF6;overflow:hidden}.laik-bar i{display:block;height:100%;background:linear-gradient(90deg,#FFC94A,#FF9F43)}' +
    '.laik-toast{position:fixed;left:50%;top:14px;transform:translate(-50%,-140%);z-index:9000;display:flex;align-items:center;gap:10px;padding:8px 18px 8px 8px;border-radius:999px;background:#fff;box-shadow:0 10px 30px rgba(30,58,95,.3);font-weight:600;font-size:19px;transition:transform .45s cubic-bezier(.2,1.4,.4,1);pointer-events:none}' +
    '.laik-toast.on{transform:translate(-50%,0)}.laik-toast img{width:44px;height:44px;object-fit:contain;animation:laikspin 1.2s ease-in-out}' +
    '@keyframes laikspin{0%{transform:rotateY(0) scale(.6)}60%{transform:rotateY(540deg) scale(1.15)}100%{transform:rotateY(720deg) scale(1)}}' +
    '.laik-house{position:fixed;right:14px;bottom:54px;z-index:55;width:104px;border:0;background:none;cursor:pointer;padding:0;display:flex;flex-direction:column;align-items:center;filter:drop-shadow(0 6px 10px rgba(30,58,95,.3))}' +
    '.laik-house img{width:100%;height:auto;display:block;transition:transform .2s}.laik-house:hover img{transform:translateY(-3px) scale(1.04)}' +
    '.laik-house span{margin-top:-6px;padding:3px 10px;border-radius:999px;background:rgba(255,255,255,.95);font-weight:600;font-size:13px;white-space:nowrap}' +
    '.laik-house b{position:absolute;top:-4px;right:-2px;padding:2px 8px;border-radius:999px;background:#FFC94A;font-size:12px;animation:laikpulse 1.4s ease-in-out infinite}' +
    '@keyframes laikpulse{50%{transform:scale(1.12)}}' +
    '.laik-ov{position:fixed;inset:0;z-index:9500;background:rgba(14,28,58,.55);display:flex;align-items:center;justify-content:center;padding:14px}' +
    '.laik-card{position:relative;width:min(560px,100%);max-height:calc(100vh - 28px);overflow:auto;background:#fff;border-radius:30px;padding:22px 22px 18px;box-shadow:0 20px 50px rgba(0,0,0,.4);box-sizing:border-box}' +
    '.laik-card h2{margin:0 0 4px;font-weight:600;font-size:28px;display:flex;align-items:center;gap:10px}.laik-card h2 img{width:48px;height:48px;object-fit:contain}' +
    '.laik-card p{margin:0 0 12px;font-family:Nunito,system-ui,sans-serif;font-size:16px;font-weight:600;color:#3D5A7A}' +
    '.laik-row{display:flex;align-items:center;gap:10px;padding:8px 10px;border-radius:16px;background:#F5F9FD;margin-bottom:6px;font-size:16px}' +
    '.laik-row img{width:34px;height:34px;object-fit:contain}.laik-isl{position:relative;flex:0 0 auto;width:52px;height:52px}.laik-row .laik-isl img{width:52px;height:52px}.laik-row .laik-isl img.hb{position:absolute;right:-6px;bottom:-4px;width:24px;height:24px;filter:drop-shadow(0 1px 2px rgba(0,0,0,.25))}.laik-row .n{flex:1;font-weight:600}.laik-row .g{font-family:Nunito,sans-serif;font-weight:700;font-size:14px;color:#3D5A7A}' +
    '.laik-row.new{background:#FFF4D6}.laik-x{position:absolute;right:12px;top:12px;width:40px;height:40px;border-radius:50%;border:0;background:#EEF6FC;cursor:pointer;font-size:20px;color:#1E3A5F}' +
    '.laik-big{display:flex;gap:14px;justify-content:center;align-items:center;margin:4px 0 12px}.laik-big div{display:flex;align-items:center;gap:6px;font-size:30px;font-weight:600}.laik-big img{width:52px;height:52px;object-fit:contain}' +
    '.laik-btn{min-height:52px;padding:0 24px;border:0;border-radius:999px;background:#FF8A7A;color:#fff;font:inherit;font-size:20px;font-weight:600;cursor:pointer;box-shadow:0 5px 0 #D9675A}' +
    '.laik-unlock{position:relative;width:min(340px,80vw);aspect-ratio:1}.laik-unlock img{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;transition:opacity .4s}' +
    '.laik-unlock .k{width:34%;height:34%;inset:auto;left:-30%;top:55%;animation:laikkey 1.3s cubic-bezier(.4,.1,.3,1) forwards}' +
    '@keyframes laikkey{0%{transform:translate(0,0) rotate(-30deg)}70%{transform:translate(160%,-12%) rotate(0)}85%{transform:translate(160%,-12%) rotate(90deg)}100%{transform:translate(160%,-12%) rotate(90deg);opacity:0}}' +
    '.laik-spark{position:absolute;width:26%;height:26%;object-fit:contain;animation:laikpop .9s ease-out forwards;pointer-events:none}' +
    '@keyframes laikpop{0%{transform:scale(.2);opacity:0}40%{opacity:1}100%{transform:scale(1.2) translateY(-40%);opacity:0}}' +
    '@media (max-width:640px){.laik-hud{top:64px;font-size:15px}.laik-house{width:80px}}' +
    '@media (prefers-reduced-motion:reduce){.laik-toast,.laik-toast img,.laik-house b,.laik-unlock .k,.laik-spark{animation:none!important;transition:none!important}}';
  function addCss() { if (document.getElementById('laik-css')) return; var st = document.createElement('style'); st.id = 'laik-css'; st.textContent = css; document.head.appendChild(st); }
  function el(tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  // ---------- toast ----------
  var toastEl = null, toastT = 0;
  function toast(img, text) {
    addCss(); if (!toastEl) { toastEl = el('div', 'laik laik-toast'); toastEl.setAttribute('role', 'status'); document.body.appendChild(toastEl); }
    toastEl.innerHTML = '<img alt="" src="' + img + '"><span>' + esc(text) + '</span>';
    toastEl.classList.remove('on'); void toastEl.offsetWidth; toastEl.classList.add('on');
    clearTimeout(toastT); toastT = setTimeout(function () { toastEl && toastEl.classList.remove('on'); }, 3600);
  }

  // ---------- awarding ----------
  var changed = [];
  function onChange(fn) { changed.push(fn); }
  function fire() { changed.forEach(function (f) { try { f(); } catch (e) {} }); }
  function add(n, why, opts) {
    opts = opts || {}; var s = load(), before = keysEarned(s); s.tokens += n; save(s); var after = keysEarned(s);
    var gotKey = after > before;
    chime(gotKey);
    var label = '+' + n + ' ' + (uk() ? (n === 1 ? 'жетон знань' : (n < 5 ? 'жетони знань' : 'жетонів знань')) : (n === 1 ? 'knowledge token' : 'knowledge tokens'));
    toast(asset('token'), label + pinNotice(s.tokens,n));
    if (opts.voice) setTimeout(function () { say(opts.voice); }, 300);
    if (gotKey) setTimeout(function () { toast(asset('key'), tr('You earned a Knowledge Key!', 'У тебе новий Ключ знань!')); chime(true); if (opts.keyVoice !== false) say('k_key'); }, 3900);
    fire(); return gotKey;
  }
  var awardsThisPage = 0;
  function gameDone() {
    if (!gameIsland || awardsThisPage >= 2) return;
    awardsThisPage++;
    var s = load(), first = !s.games[page]; s.games[page] = (s.games[page] | 0) + 1; save(s);
    setTimeout(function () { add(first ? 3 : 1, 'game', { keyVoice: true }); }, 900);
  }
  // Watch every game's screen changes: reaching an end/recap/won screen counts as finishing.
  var END = { end: 1, recap: 1, won: 1, done: 1, win: 1 };
  function patch() {
    var D = window.DCLogic; if (!D || !D.prototype || D.prototype.__laik) return !!(D && D.prototype && D.prototype.__laik);
    var orig = D.prototype.setState;
    D.prototype.setState = function (u, cb) {
      try {
        if (gameIsland && u && typeof u === 'object' && typeof u.screen === 'string') {
          var prev = this.state && this.state.screen;
          if (END[u.screen] && prev !== u.screen) gameDone();
        }
      } catch (e) {}
      return orig.apply(this, arguments);
    };
    D.prototype.__laik = true; return true;
  }
  if (!patch()) { var tries = 0, iv = setInterval(function () { if (patch() || ++tries > 200) clearInterval(iv); }, 50); }
  // Games with no end screen: a good long play counts too.
  if (gameIsland) {
    var taps = 0, t0 = Date.now();
    window.addEventListener('pointerdown', function () { taps++; }, { capture: true, passive: true });
    setInterval(function () { if (!awardsThisPage && taps >= 12 && Date.now() - t0 > 150000) gameDone(); }, 5000);
  }

  // ---------- HUD ----------
  var hudEl = null;
  function hudHtml() {
    var s = load(), k = keysFree(s), prog = (s.tokens % PER_KEY) / PER_KEY, h = hero(), face = '';
    if (h && A[h.h]) face = '<span class="laik-face" style="' + faceCss(h.h) + '"></span>';
    return face + pinArt(wornPin(s),22) + '<img alt="" src="' + asset('token') + '"><span>' + s.tokens + '</span><img alt="" src="' + asset('key') + '" style="margin-left:6px"><span>' + k + '</span><span class="laik-bar"><i style="width:' + Math.round(prog * 100) + '%"></i></span>';
  }
  function hud() {
    addCss(); if (!hudEl) { hudEl = el('button', 'laik laik-hud'); hudEl.type = 'button'; hudEl.onclick = passport; document.body.appendChild(hudEl); }
    var s = load(); hudEl.setAttribute('aria-label', tr('Knowledge passport: ', 'Паспорт знань: ') + s.tokens + tr(' tokens, ', ' жетонів, ') + keysFree(s) + tr(' keys', ' ключів'));
    hudEl.innerHTML = hudHtml();
  }
  onChange(function () { if (hudEl) hud(); if (houseEl) house(); });

  // ---------- passport ----------
  function islandName(i) { return uk() ? i.uk : i.en; }
  function closeOv(ov) { try { stop(); ov.remove(); } catch (e) {} }
  function passport() {
    addCss();
    if(document.querySelector('dialog.kbook')) return;
    const s=load(),book=el('dialog','laik kbook'),n=s.tokens%PER_KEY,need=PER_KEY-n;
    const stamps={
      hometown:['#ffedd0','#b3521e','#ff7956','M8 28L32 8 56 28V33H51V55H38V39H26V55H13V33H8Z'],
      stargazer:['#e9e3ff','#5549aa','#8770ef','M10 33A22 22 0 0 1 52 23Q60 21 62 26Q66 34 36 45Q10 55 3 46Q0 40 10 33M14 43Q41 38 56 28Q55 27 53 28Q35 39 14 43M16 50Q41 46 54 36Q49 59 22 54Z'],
      heartbeat:['#ffe1e6','#ae385d','#ff5274','M32 56C-11 30 10 -3 32 17C54 -3 75 30 32 56Z'],
      brainworks:['#cef4ee','#10746f','#10b6ae','M30 15C30 4 16 6 16 17Q6 18 9 30Q1 40 14 46Q15 60 30 54ZM34 15C34 4 48 6 48 17Q58 18 55 30Q63 40 50 46Q49 60 34 54Z'],
      melody:['#ffebca','#a04413','#f89624','M19 40V19Q19 16 23 15L52 8Q56 7 56 11V42C56 54 36 56 36 46Q36 37 49 37V22L26 28V48C26 59 6 61 6 50Q6 41 19 40Z']
    };
    function stamp([id,[paper,ink,color,path]],idx){
      const i=ISL.find(o=>o.id===id);if(!i)return '';
      const total=i.games.length,done=i.games.filter(g=>s.games[g]).length;
      const fresh=!done&&!s.islands[id];
      const detail={
        hometown:'M27 27H37M32 22V32',brainworks:'M16 18Q24 18 23 25M14 45Q14 36 22 36M48 18Q40 18 41 25M50 45Q50 36 42 36',
        heartbeat:'M11 32H23L29 23 35 41 41 31H52',
        stargazer:'M9 41Q37 37 55 25',melody:'M24 20L49 14'
      }[id];
      return `<a class="kstamp" href="./${i.town}.dc.html" style="--paper:${paper};--ink:${ink};--tone:${color};--wait:${idx*50}ms">
        <div class="kseal"><svg aria-hidden="true" viewBox="0 0 64 64"><path fill="currentColor" d="${path}"/><path d="${detail}" stroke="white" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/></svg></div>
        <strong>${esc(islandName(i))}</strong>
        <span class="kgames">${done} / ${total} ${tr('games','ігор')}</span>
        <span class="ktrack"><b style="width:${100*done/Math.max(total,1)}%"></b></span>
        ${fresh?'<small>'+tr('New','Нове')+'</small>':''}</a>`;
    }
    book.setAttribute('aria-labelledby','k-title');
    book.innerHTML=`<style>
    .kbook{box-sizing:border-box;width:min(94vw,580px);max-width:none;max-height:92dvh;padding:clamp(12px,3vw,24px);border:4px solid white;border-radius:30px;background:#fffcf3;color:#243859;box-shadow:0 7px #dad6ed,0 20px 55px #20275050;text-align:left;overscroll-behavior:contain}
    .kbook::backdrop{background:#19234373;backdrop-filter:blur(6px)}
    .kbook *{box-sizing:border-box}
    .kbook h2{display:flex;align-items:center;gap:8px;margin:0;font:600 clamp(17px,4.8vw,28px)/1.1 Fredoka,system-ui}
    .kbook h2 img{width:1.7em}
    .kbook button{margin-left:auto;background:#ebeefe;border:none;border-radius:50%;width:38px;height:38px;flex:none;color:inherit;font:500 27px/1 sans-serif;cursor:pointer}
    .kcount,.kmeters,.kprizes,.kstats{display:flex;align-items:center}
    .kprizes{background:#ede9ff;border-radius:20px;margin:14px 0;padding:12px;gap:14px}
    .kstats{flex:1;display:block;min-width:0}
    .kcount{font-size:clamp(14px,3.5vw,18px);gap:6px;font-weight:600}
    .kcount img{width:30px}
    .kmeters{gap:3px;margin:6px 0}
    .kmeters b{flex:1;height:13px;background:white;border-radius:6px;box-shadow:inset 0 2px #39296316}
    .kmeters b.on{background:linear-gradient(#ffe278,#ffb327);box-shadow:inset 0 -2px #ee9323}
    .kbook .kmore{font:700 clamp(12px,2.8vw,14px) Nunito,system-ui;color:#574793}
    .kkeys{font-size:21px;display:flex;align-items:center;gap:4px}
    .kkeys img{width:clamp(32px,9vw,51px)}
    .kstamps{display:flex;flex-wrap:wrap;justify-content:center;gap:14px 3%;padding-top:13px;border-top:2px dashed #ded7c6}
    .kstamp{position:relative;text-decoration:none;color:var(--ink);background:var(--paper);width:31%;padding:10px 2px 12px;display:flex;flex-direction:column;align-items:center;border-radius:17px;gap:3px;box-shadow:0 3px color-mix(in srgb,var(--tone) 33%,white);font:600 clamp(13px,3.3vw,18px)/1.2 Fredoka,system-ui}
    .kstamp strong{font-weight:600;overflow-wrap:anywhere;max-width:100%}
    .kseal{position:relative;width:58%;max-width:74px;aspect-ratio:1;border-radius:50%;border:2px dashed color-mix(in srgb,var(--tone) 50%,white);background:#ffffff9c;display:grid;place-items:center}
    .kseal svg{width:85%;height:85%;color:var(--tone);filter:drop-shadow(0 2px 0 #53295027)}
    .kstamp small{position:absolute;top:6px;left:4px;background:white;color:var(--ink);padding:2px 5px;border-radius:12px;font-size:11px;transform:rotate(-7deg)}
    .kgames{font:700 clamp(11px,2.6vw,14px) Nunito,system-ui}
    .ktrack{width:73%;height:6px;background:#fff;border-radius:8px;margin-top:3px}
    .ktrack b{display:block;height:100%;background:var(--tone);border-radius:inherit}
    .kbook p{font:700 clamp(12px,2.8vw,15px)/1.35 Nunito,system-ui;text-align:center;margin:17px 0 0;color:#445677}
    .kbook :focus-visible{outline:3px solid #5339aa;outline-offset:3px}
    @media(prefers-reduced-motion:no-preference){
    .kstamp{animation:karrive .34s ease-out var(--wait) backwards}
    .kseal svg{transition:transform .25s}
    .kstamp:is(:hover,:focus-visible) svg{transform:translateY(-3px) rotate(-7deg)}
    .kkeys img{animation:keyrock 5s infinite}
    @keyframes karrive{from{opacity:0;transform:translateY(6px)}}
    @keyframes keyrock{0%,85%,100%{transform:none}92%{transform:rotate(9deg)}}}
    .kcover{position:relative;display:flex}
    .kbadge{position:absolute;bottom:-3px;right:-5px;display:flex}
    .kpins{display:flex;justify-content:space-evenly;margin:8px 0 14px}
    .kbook .kpin{position:relative;margin:0;width:clamp(44px,12vw,56px);height:auto;aspect-ratio:1;display:grid;place-items:center;padding:0;background:#fff3da;box-shadow:inset 0 2px 3px #78422822}
    .kpin small{position:absolute;bottom:-4px;background:#fff;border-radius:10px;padding:1px 6px;font:700 12px Nunito,system-ui}
    .kpin:has(small) svg{opacity:.55}
    .kpin[aria-pressed=true]{outline:3px solid #7354ce;background:#efeaff}
    .kpin[aria-pressed=true]:after{content:'✓';position:absolute;right:-3px;bottom:-3px;color:white;background:#7354ce;border-radius:50%;font: bold 13px/18px system-ui;width:18px}
    .kbook .khint{margin:0;font-size:13px}
    @media(prefers-reduced-motion:no-preference){.kpin svg{transition:transform .2s}.kpin:hover svg{transform:rotate(-10deg) scale(1.12)}}
    </style>
    <h2 id="k-title"><span class="kcover"><img alt="" src="${asset('passport')}"><span class="kbadge">${pinArt(wornPin(s),24)}</span></span>${tr('Knowledge Passport','Паспорт знань')}<button aria-label="${tr('Close','Закрити')}">×</button></h2>
    <div class="kprizes"><div class="kstats"><div class="kcount"><img alt="" src="${asset('token')}">${s.tokens} ${tr(s.tokens===1?'token':'tokens','жетонів')}</div>
    <div class="kmeters" aria-hidden="true">${Array.from({length:PER_KEY},(_,j)=>'<b class="'+(j<n?'on':'')+'"></b>').join('')}</div>
    <div class="kmore">${tr(need+' more for a key','До ключа залишилось '+need)}</div></div>
    <div class="kkeys"><img alt="${tr('Available keys','Доступні ключі')}" src="${asset('key')}">${keysFree(s)}</div></div>
    <p class="khint" role="status"></p><div class="kpins" role="group" aria-label="${tr('My pins','Мої значки')}"></div>
    <nav class="kstamps">${Object.entries(stamps).map(stamp).join('')}</nav>
    <p>${tr('Play games to earn tokens. Use a key to open a Wonder House!','Грай, щоб заробляти жетони. Відкрий ключем Дім чудес!')}</p>`;
    const pins=pinSet(),next=pins.find(p=>p[0]>s.tokens);
    const tray=book.querySelector('.kpins'),hint=book.querySelector('.khint');
    function goal(pin){
      const left=pin[0]-s.tokens;
      hint.textContent=tr(left+' more for the '+pin[1]+' pin','До значка «'+pin[1]+'» ще '+left);
    }
    if(next)goal(next);
    else hint.textContent=tr('You found every pin!','Усі значки зібрано!');
    pins.forEach(pin=>{
      const button=el('button','kpin'),locked=pin[0]>s.tokens;
      button.setAttribute('aria-label',pin[1]+(locked?tr(' — tokens needed: ',' — потрібно жетонів: ')+(pin[0]-s.tokens):''));
      button.setAttribute('aria-pressed',String(wornPin(s)[0]===pin[0]));
      button.innerHTML=pinArt(pin,36)+(locked?'<small>'+pin[0]+'</small>':'');
      button.onclick=()=>{
        if(locked){goal(pin);return}
        const latest=load();
        latest.pin=pin[0];save(latest);fire();
        for(const b of tray.children)b.setAttribute('aria-pressed',String(b===button));
        book.querySelector('.kbadge').innerHTML=pinArt(pin,24);
        hint.textContent=tr('Wearing the '+pin[1]+' pin','Обрано значок «'+pin[1]+'»');
      };
      tray.appendChild(button);
    });
    document.body.appendChild(book);
    book.querySelector('button').onclick=()=>book.close();
    book.onclick=e=>{if(e.target===book&&!book.matches(':hover'))book.close()};
    book.onclose=()=>closeOv(book);
    book.showModal(); say('k_passport');
  }
  function pinSet(){
    return [
      [0,tr('Star','Зірка'),'#ffb51c','M32 7L40 23 58 26 45 39 48 56 32 48 16 56 19 39 6 26 24 23Z'],
      [3,tr('Lightning','Блискавка'),'#26bedd','M35 6H49L37 25H53L20 58 27 35H12Z'],
      [6,tr('Butterfly','Метелик'),'#f6639b','M32 31C6 -8 -3 27 16 35C2 53 23 61 32 41C41 61 62 53 48 35C67 27 58 -8 32 31Z'],
      [12,tr('Moon','Місяць'),'#9471ee','M42 8A25 25 0 1 0 56 44A22 22 0 0 1 42 8Z'],
      [24,tr('Crown','Корона'),'#ff8537','M13 49L6 17 22 29 32 9 42 29 58 17 51 49Z']
    ];
  }
  function pinArt(pin,size){
    return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 64 64" style="flex:none;filter:drop-shadow(0 2px 0 #45226630)"><path d="${pin[3]}" fill="${pin[2]}" stroke="${pin[2]}" stroke-width="5" stroke-linejoin="round"/><path d="${pin[3]}" fill="none" stroke="white" stroke-opacity=".42" stroke-width="2" stroke-linejoin="round"/><path fill="white" d="M29 23Q30 31 37 32Q30 33 29 40Q28 33 21 32Q28 31 29 23"/></svg>`;
  }
  function wornPin(s){
    return pinSet().find(p=>p[0]===s.pin && p[0]<=s.tokens)||pinSet()[0];
  }
  function pinNotice(total,n){
    const pin=pinSet().find(p=>p[0]>total-n&&p[0]<=total);
    return pin?tr(' · New pin! '+pin[1],' · Новий значок! '+pin[1]):'';
  }
  function wonderArt(id,open){
    const themes={
      hometown:['#ff9360','#dd4340','#168b83','M10 58 Q6 51 18 42 L53 14 Q60 8 67 14 L102 42 Q114 51 110 58Z','M60 40C40 28 55 21 60 28C65 21 80 28 60 40'],
      stargazer:['#9686ff','#5036b4','#273777','M9 58Q8 47 15 46A45 38 0 0 1 105 46Q112 47 111 58Z','M65 17A12 12 0 1 0 74 35A13 13 0 0 1 65 17'],
      heartbeat:['#ff899e','#e03060','#883663','M10 58Q4 28 26 18Q43 9 60 24Q77 9 94 18Q116 28 110 58Z','M34 39H50L56 31L62 45L68 37H86'],
      brainworks:['#58e0cc','#009699','#245279','M10 58Q-1 35 22 30Q20 14 42 15Q60 -1 78 15Q100 14 98 30Q121 35 110 58Z','M57 34A10 10 0 1 1 63 34V37H57ZM57 42H63'],
      melody:['#d394ff','#9140c6','#52449c','M8 58Q5 43 22 39Q46 35 66 18Q95 0 101 38Q115 42 112 58Z','M55 38V24L74 19V34A5 4 0 1 1 71 31V25L58 29V39A5 4 0 1 1 55 38']
    };
    const [a,b,c,roof,mark]=themes[id]||themes.hometown;
    const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 112">
    <defs>${[['r',a,b],['w','#ffdc9e','#fff5da'],['g','#fff68a','#ffac12'],['d','#283257','#ffbd48']].map(([k,x,y])=>`<linearGradient id="${k}" x2="0" y2="1"><stop stop-color="${x}"/><stop offset="1" stop-color="${y}"/></linearGradient>`).join('')}</defs>
    <ellipse cx="60" cy="102" rx="47" ry="6" fill="#302550" opacity=".18"/>
    <rect x="16" y="42" width="88" height="60" rx="16" fill="url(#w)" stroke="#edb579" stroke-width="3"/>
    <path d="${roof}" fill="url(#r)" stroke="${b}" stroke-width="7" stroke-linejoin="round"/>
    <path d="${mark}" stroke="#fff9ce" stroke-width="${id==='heartbeat'?4:1.5}" fill="${id==='heartbeat'?'none':'#fff9ce'}" stroke-linecap="round" stroke-linejoin="round"/>
    ${[29,91].map(x=>`<rect x="${x-6}" y="68" width="12" height="18" rx="6" fill="url(#g)" stroke="#dd8941" stroke-width="2"/><path d="M${x-5} 77h10" stroke="#fff9c6" stroke-width="3"/>`).join('')}
    <path d="M39 102V79A21 21 0 0 1 81 79V102Z" fill="${open?'url(#d)':c}" stroke="#ffca80" stroke-width="4"/>
    ${open?'<path fill="#fffbc2" d="M60 64Q62 78 74 79Q62 80 60 94Q58 80 46 79Q58 78 60 64"/><path fill="#ffe980" d="M41 101H79L90 107H30Z"/>':'<path d="M52 81V75A8 8 0 0 1 68 75V81" fill="none" stroke="#fff1a5" stroke-width="5"/><rect x="46" y="77" width="28" height="20" rx="6" fill="url(#g)"/><path fill="#6e381d" d="M58 87a4 4 0 1 1 4 0l1 6h-6Z"/>'}
    <path fill="#fff6ac" d="M14 9Q15 20 25 21Q15 22 14 33Q13 22 3 21Q13 20 14 9M105 3Q106 11 113 12Q106 13 105 21Q104 13 97 12Q104 11 105 3"/></svg>`;
    return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg);
  }
  // ---------- Wonder House door on island towns ----------
  var houseEl = null;
  function house() {
    if (!townIsland || !townIsland.house) return; addCss();
    if (!houseEl) { houseEl = el('button', 'laik laik-house'); houseEl.type = 'button'; houseEl.onclick = houseTap; document.body.appendChild(houseEl); }
    var s = load(), open = !!s.open[townIsland.id], k = keysFree(s);
    houseEl.setAttribute('aria-label', tr('Wonder House', 'Дім чудес') + (open ? '' : tr(' (locked)', ' (зачинено)')));
    houseEl.innerHTML = '<img alt="" src="' + wonderArt(townIsland.id,open) + '"><span>' + tr('Wonder House', 'Дім чудес') + '</span>' + (!open && k > 0 ? '<b>' + tr('Use a key!', 'Є ключ!') + '</b>' : '');
  }
  function go() { location.href = 'WonderHouse.dc.html?island=' + townIsland.id; }
  function houseTap() {
    var s = load(), id = townIsland.id;
    if (s.open[id]) { go(); return; }
    var ov = el('div', 'laik laik-ov'), card = el('div', 'laik-card');
    ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    card.style.textAlign = 'center';
    if (keysFree(s) > 0) {
      card.innerHTML = '<h2 style="justify-content:center">' + tr('Wonder House', 'Дім чудес') + '</h2><div class="laik-unlock" style="margin:0 auto"><img class="h0" alt="" src="' + wonderArt(townIsland.id,false) + '"><img class="h1" alt="" style="opacity:0" src="' + wonderArt(townIsland.id,true) + '"><img class="k" alt="" src="' + asset('key') + '"></div>';
      ov.appendChild(card); document.body.appendChild(ov);
      s.open[id] = Date.now(); save(s); fire();
      setTimeout(function () {
        var u = card.querySelector('.laik-unlock'); card.querySelector('.h1').style.opacity = 1; card.querySelector('.h0').style.opacity = 0; chime(true);
        [[10, 10], [60, 0], [70, 50], [0, 55]].forEach(function (p, i) { var sp = el('img', 'laik-spark'); sp.src = asset('sparkle'); sp.alt = ''; sp.style.left = p[0] + '%'; sp.style.top = p[1] + '%'; sp.style.animationDelay = (i * 0.12) + 's'; u.appendChild(sp); });
        say('k_unlock', function () { go(); });
        setTimeout(go, 4200);
      }, 1250);
    } else {
      var need = PER_KEY - (s.tokens % PER_KEY);
      card.innerHTML = '<button class="laik-x" aria-label="' + tr('Close', 'Закрити') + '">✕</button><h2 style="justify-content:center">' + tr('Wonder House', 'Дім чудес') + '</h2>' +
        '<img alt="" src="' + wonderArt(townIsland.id,false) + '" style="width:min(220px,50vw);height:auto">' +
        '<p style="font-size:18px">' + tr('This Wonder House is locked. Collect ' + need + ' more knowledge ' + (need === 1 ? 'token' : 'tokens') + ' to earn a key!', 'Дім чудес зачинено. Збери ще ' + need + ' ' + (need === 1 ? 'жетон' : need < 5 ? 'жетони' : 'жетонів') + ' знань, щоб отримати ключ!') + '</p>' +
        '<div class="laik-big"><div><img alt="" src="' + asset('token') + '">' + (s.tokens % PER_KEY) + ' / ' + PER_KEY + '</div></div>' +
        '<button class="laik-btn">' + tr('OK, let’s play!', 'Гаразд, граймо!') + '</button>';
      ov.appendChild(card); document.body.appendChild(ov);
      card.querySelector('.laik-x').onclick = card.querySelector('.laik-btn').onclick = function () { closeOv(ov); };
      ov.onclick = function (e) { if (e.target === ov) closeOv(ov); };
      say('k_need');
    }
  }

  // ---------- boot ----------
  function boot() {
    var showHud = page === 'Main' || !!townIsland || page === 'WonderHouse';
    if (showHud) hud();
    if (townIsland) {
      house();
      var s = load();
      if (!s.islands[townIsland.id]) { s.islands[townIsland.id] = Date.now(); save(s); setTimeout(function () { add(2, 'island', { voice: 'k_island' }); }, 2600); }
    }
    window.addEventListener('storage', function (e) { if (!e || e.key === 'lai_knowledge' || e.key === 'lai_lang' || e.key === 'lai_hero') fire(); });
  }
  window.LAIK = { load: load, save: save, add: add, say: say, stop: stop, chime: chime, toast: toast, asset: asset, A: A, ISL: ISL, keysFree: keysFree, hero: hero, faceCss: faceCss, face: function (hid) { if (hid === 'hero_custom') { try { var f = localStorage.getItem('lai_hero_face'); if (f) return f; } catch (e) {} } return A['face_' + hid] ? asset('face_' + hid) : asset(hid); }, customHero: customHero, hatStyle: hatStyle, heroAR: heroAR, HATS: HATS, passport: passport, refresh: fire, gameDone: gameDone, uk: uk };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
