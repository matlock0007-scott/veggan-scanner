# Audit 264 — complete multilingual label evidence, 2027-01-01
## Verified outcome
- Prior baseline Audit 263: 30,796 existing Needs Verification rows. Audited 5,008 distinct source records in targeted beverage, additive and provenance cohorts; 117 candidate status differences, six deferred for identity/OCR/origin uncertainty. No claim of exhaustive database review.
- PR #14 merged: 5282aefa34cd3771953e6bff8d28eee5b5f89c08; integration safety run 53185074418 SUCCESS; push read-only audit validation 53185196645 SUCCESS.
- Catalog version 552aa7c22fcccea1-catalog-v26; shared live hash 9d5f069cc6a7d2fc. Supabase vv-live-product-lookup-v1 version 47 ACTIVE, JWT retained, all three deployed file contents matched merged source.
- Local catalog/customer display parity, generated live core parity, persistence, exact barcode, service-only write, cache reuse, nonfood/food identity, live open evidence, nested precautionary text and fallback fixtures passed. No front page layout or scanner UI changes. Physical device testing not performed.
- 111 rows committed in guarded transaction and verified exact status, version, evidence hash, reasons and warnings by independent readback: 97 holds to Vegan, 9 holds to Not Vegan, 5 legacy binary decisions moved to Needs Verification (four damaged additive codes and one mistranslated cross-contact/advisory panel). 107 OFF, 4 USDA. No changed protected manual records, inserts, or cross-source conflicts on selected codes. No external paid requests.
- Remaining legacy holds total **30,695** (OFF 27,205; USDA 3,490; Alternatives 0); all three tables zero null screen_status. Net decrease 101. No assertion that new scheduled downloads completed.
## Shared repair
Exact multilingual ingredient/additive vocabulary and role grammar, explicit warnings for unspecified origins, rejection of incomplete additive-only lists and conflicting named fruit juice evidence, narrow organic-origin attribution normalization and malformed additive codes. Preserve cross-contact warnings distinct from intentional ingredients. No new unclassified products permitted to enter the active catalog; preserve existing private staging/import gate. 
## Next
Continue targeted cohorts with complete reliable labels and old false binary decisions, preserve accuracy over count. Six deferred cases require better evidence; do not guess. Verify actual import gate receipts before reporting any increase in imports.
## Verified per-source write receipt
| Table | Barcode | Country | Prior | Verified | Evidence hash |
|---|---|---|---|---|---|
| vv_bulk_off | 00000006772550 | en:italy | Needs Verification | Vegan | 5478cef06179b87c286dd8b8ff6af3cb |
| vv_bulk_off | 00000042030034 | en:germany | Needs Verification | Vegan | 59eb98f9011400a21616b2855d7a7ac0 |
| vv_bulk_off | 00000042031864 | en:germany | Needs Verification | Vegan | 4be58015c6dc50755fb3ef0641e80785 |
| vv_bulk_off | 00000042116417 | en:germany | Needs Verification | Vegan | 4e1d7d0316537bdbf03bc9c73be3459d |
| vv_bulk_off | 00000042143598 | en:france | Needs Verification | Vegan | 34074d735d6428499fdbd21974572f4f |
| vv_bulk_off | 00000042490425 | en:germany | Needs Verification | Vegan | 6522df8c35995ea8515fcdee2e3143fc |
| vv_bulk_off | 00000054031692 | en:austria | Needs Verification | Vegan | 3b9418a0bd5442ebad74d57fb8eb7d7a |
| vv_bulk_off | 00000054490147 | en:belgium | Needs Verification | Vegan | 1d12214faee0a8032bac4911b02522a9 |
| vv_bulk_off | 00000070118476 | en:norway | Needs Verification | Vegan | f44308fd7466e8814ce83294c3eac398 |
| vv_bulk_off | 00000070118490 | en:norway | Needs Verification | Vegan | ff6519a14f16e6a39aad84b59b517061 |
| vv_bulk_off | 00000070119022 | en:norway | Needs Verification | Vegan | 3e10522064aa99499e6a74ff7bc36582 |
| vv_bulk_off | 00000086933148 | en:france | Needs Verification | Vegan | 94703038fcb00327c7c4d1b6cdf8a345 |
| vv_bulk_off | 00000087167016 | en:france | Needs Verification | Vegan | c19b12c72376e3057b65f9ca40c79f49 |
| vv_bulk_off | 00000090446849 | en:brazil | Needs Verification | Vegan | dd2aa15f0d3326b1c8d47ccb26af9574 |
| vv_bulk_off | 00745604536325 | en:france | Needs Verification | Vegan | 9a0e1c849806111e704bc18ee76d6501 |
| vv_bulk_off | 00751320761361 | en:brazil | Needs Verification | Vegan | 3e35a8c663a19afc13fff0f0d37f258c |
| vv_bulk_off | 01232456897128 | en:brazil | Needs Verification | Vegan | 445295b207ca9a5ebac4bae3d5c10a49 |
| vv_bulk_off | 01232456897180 | en:brazil | Needs Verification | Vegan | 011c7493bdc73e1de1f31c4bb01f6fef |
| vv_bulk_off | 01232456897203 | en:brazil | Needs Verification | Vegan | e100fc065e68314d35b84303ae931982 |
| vv_bulk_off | 03665676000869 | en:france | Needs Verification | Vegan | 42a823ff34f33fe39f8f14a105dde1db |
| vv_bulk_off | 04000140722226 | en:germany | Needs Verification | Vegan | f0ee76fdc5bfba85a752e6d1257123a5 |
| vv_bulk_off | 04013196001566 | en:germany | Needs Verification | Vegan | 999d5b8e9e29b3651c2ac2198b949c5f |
| vv_bulk_off | 04016389041080 | en:germany | Needs Verification | Vegan | 8a92467bb932426feda70231e87901de |
| vv_bulk_off | 04053400201498 | en:germany | Needs Verification | Vegan | 670e61fdc2a76b37515b4d698fc1ba0b |
| vv_bulk_off | 04060800009715 | en:austria | Needs Verification | Vegan | bfde132deb49c4384c87bd485a7db05c |
| vv_bulk_off | 04062139025336 | en:germany | Needs Verification | Vegan | 52b8a3648dd73b95c57c3fc1ff78637f |
| vv_bulk_off | 04099200025667 | en:switzerland | Needs Verification | Vegan | ba615df9359d81b3f1b347211f08af9f |
| vv_bulk_off | 04102430315504 | en:france | Needs Verification | Vegan | a89eaa7bc26171f74cf39f2ea72295e5 |
| vv_bulk_off | 05000112546392 | en:germany | Needs Verification | Vegan | 674d130831ea404fb98d1e95278f423f |
| vv_bulk_off | 05000112570939 | en:spain | Needs Verification | Vegan | 604fc1963bc1269c11f55714131c1022 |
| vv_bulk_off | 05000112703399 | en:germany | Needs Verification | Vegan | 27045345aab0a6c0cf772d618a378a52 |
| vv_bulk_off | 05010038000359 | en:france | Needs Verification | Vegan | 942f438af5b1aa832aeeeb81ffd6bcd4 |
| vv_bulk_off | 05410228282457 | en:belgium | Needs Verification | Vegan | a03325aff82985732206d41cee3cfa56 |
| vv_bulk_off | 05449000241375 | en:italy | Needs Verification | Vegan | 1aead99cd58e6715ebd248e0bd7a45f0 |
| vv_bulk_off | 05741000007624 | en:italy | Needs Verification | Vegan | 086c0c03f1b7f89b98ee3753630aa7d5 |
| vv_bulk_off | 07030019528823 | en:norway | Needs Verification | Vegan | 61af2f5878db979dcaac934978096fd7 |
| vv_bulk_off | 07030019535692 | en:norway | Needs Verification | Vegan | 20b377be80ef705ac59d961796adb624 |
| vv_bulk_off | 07033050315155 | en:norway | Needs Verification | Vegan | 24be40fb8f5705602b36f3a4153689f9 |
| vv_bulk_off | 07033050815143 | en:norway | Needs Verification | Vegan | 8f0bc455f7d569232158dbf719ad07eb |
| vv_bulk_off | 07044610874739 | en:norway | Needs Verification | Vegan | aeee43596e53b3ec7f7ae562b31f54ef |
| vv_bulk_off | 07044610874753 | en:norway | Needs Verification | Vegan | 2ec29479aac30bb4d7e264b447324022 |
| vv_bulk_off | 07044610874807 | en:norway | Needs Verification | Vegan | 52a58a22375b4b56be577b23eca1107e |
| vv_bulk_off | 07072674001372 | en:norway | Needs Verification | Vegan | 82cc7a1c09dfceec1175a9e6a9fccf70 |
| vv_bulk_off | 07072674001822 | en:norway | Needs Verification | Vegan | 4007aff73b3318a5dd4615d0c53d6d00 |
| vv_bulk_off | 07072712001203 | en:norway | Needs Verification | Vegan | fe2f22436fb2ed925d2d0bec5af9154b |
| vv_bulk_off | 07610055103699 | en:italy | Needs Verification | Vegan | 005f659e7f21b8eaf87df3335b717933 |
| vv_bulk_off | 07801620010744 | en:chile | Needs Verification | Vegan | 6dc8a8a5e5e70710ab7c9299c37a3be5 |
| vv_bulk_off | 07802100003218 | en:spain | Needs Verification | Vegan | f21927cd53c3a61fc64ca770453ebd41 |
| vv_bulk_off | 07804658020389 | en:brazil | Needs Verification | Vegan | 01b1027d28adf436218670e5f26fa4bd |
| vv_bulk_off | 07894900010398 | en:brazil | Needs Verification | Vegan | 2725ae256895bf94fd1477de42a58a32 |
| vv_bulk_off | 07894900011753 | en:brazil | Needs Verification | Vegan | a99ae202ce6d5731cf0e72d70c004ee0 |
| vv_bulk_off | 07896229800773 | en:brazil | Needs Verification | Vegan | d62aefd1d6370e81a13862c9cebd1c47 |
| vv_bulk_off | 08001440135361 | en:italy | Needs Verification | Vegan | 8de331aa9afd372390ba9c21a573082a |
| vv_bulk_off | 08001620018644 | en:italy | Needs Verification | Vegan | e4c3215072fef0692212cfea6cea7dee |
| vv_bulk_off | 08712000050092 | en:united-kingdom | Needs Verification | Vegan | 14ee10947b0fa6f290f749a1eab8cbf6 |
| vv_bulk_off | 08712000900663 | en:australia | Needs Verification | Vegan | ae176867c738f0f8ced302dd2430b6f7 |
| vv_bulk_off | 09002999034708 | en:austria | Needs Verification | Vegan | 921f6c75215ba4e4d10dd1083c486092 |
| vv_bulk_off | 00000020251208 | en:croatia | Needs Verification | Not Vegan | 27aee789c2dad4031e682a2e653372c4 |
| vv_bulk_off | 00000041287422 | en:brazil | Needs Verification | Vegan | ca1b70e253f0e382536874c090b62282 |
| vv_bulk_off | 00026662785024 | en:united-states | Needs Verification | Vegan | 816d250c4bae3427fb8d7bc105135c44 |
| vv_bulk_off | 00039153102224 | en:united-states | Needs Verification | Vegan | bc198435cf388999f0ccde7dd51e0b6f |
| vv_bulk_off | 02000710109886 | en:france | Needs Verification | Vegan | 5f59d05d211e2cd670bfb7b6f7d69a46 |
| vv_bulk_off | 02710802003847 | en:belgium | Needs Verification | Not Vegan | 405fca361ed57808b2427be7a4a37044 |
| vv_bulk_off | 03045320517101 | en:france | Needs Verification | Vegan | 36396f6a06b6a29dec818dda276b82ad |
| vv_bulk_off | 03222475714399 | en:france | Needs Verification | Vegan | 2132a1e7f5e610bb048054a1b3e462e7 |
| vv_bulk_off | 03350033232396 | en:france | Needs Verification | Vegan | 831d3a89e66ab230b4760403a8efe75b |
| vv_bulk_off | 04001428076550 | en:germany | Needs Verification | Vegan | d5aac0e2eca3c93772a1ed73fc9d4c81 |
| vv_bulk_off | 04008671851446 | en:germany | Needs Verification | Vegan | 8e768d6882a530fc9520c091cfdbcf13 |
| vv_bulk_off | 04056489957263 | en:germany | Needs Verification | Vegan | 62b0b11d656d147d14c3f88de0f36514 |
| vv_bulk_off | 04260177783168 | en:france | Needs Verification | Not Vegan | bd9f263adc6339ef9ae7eeddf3af4d47 |
| vv_bulk_off | 04311501027134 | en:germany | Needs Verification | Not Vegan | 38627157bee58ab2aded117c5511bab1 |
| vv_bulk_off | 04335619395497 | en:germany | Needs Verification | Vegan | 683e46ed1870019690992935f77b2ffc |
| vv_bulk_off | 04712966542383 | en:france | Needs Verification | Vegan | d23d1d6ee753f9c0795953c436da4b33 |
| vv_bulk_off | 04897878100088 | en:france | Needs Verification | Not Vegan | fb664930bfadc667198346091256598c |
| vv_bulk_off | 05449000214911 | en:belgium | Needs Verification | Vegan | 9453da755de77018539b9e13338c5955 |
| vv_bulk_off | 05701073061473 | en:france | Needs Verification | Not Vegan | 2a881ecda85def9e0bea8441a6736e89 |
| vv_bulk_off | 05744002360803 | en:denmark | Needs Verification | Not Vegan | cffd1a450f5ad350876061a33f427687 |
| vv_bulk_off | 07032069731765 | en:norway | Needs Verification | Vegan | 665e02998a1b2b20d0a380acba605d66 |
| vv_bulk_off | 07613039840047 | en:france | Needs Verification | Not Vegan | 656d9552c21ebffb91186d1bddd7cbdf |
| vv_bulk_off | 07730115717403 | en:uruguay | Needs Verification | Vegan | ff1cd7103b7696a8f660642ec822b12b |
| vv_bulk_off | 07801610220207 | en:chile | Needs Verification | Vegan | 4723137e8ac8b5d650bcb80b8f9aafed |
| vv_bulk_off | 07801620007041 | en:brazil | Needs Verification | Vegan | 2ae0d1cc39768eb524a6b6a328add190 |
| vv_bulk_off | 07801620007171 | en:brazil | Needs Verification | Vegan | cba23753add6cb8fe3db9bf0ab20d52f |
| vv_bulk_off | 08001120775269 | en:italy | Needs Verification | Vegan | ce996c9d858bc209ccacbd4db56cbfc4 |
| vv_bulk_off | 08002190006895 | en:italy | Needs Verification | Not Vegan | 650f54032a6902bf02c182abdea7d4bd |
| vv_bulk_off | 08004263662694 | en:italy | Needs Verification | Vegan | c9a2d63123ab48030f262d01ee5fb696 |
| vv_bulk_off | 08014111480028 | en:iraq | Needs Verification | Vegan | c39810ba9bded53cbecda8b2b8f99b00 |
| vv_bulk_off | 08411327011167 | en:brazil | Needs Verification | Vegan | c48be7901d62d8a4aee86fd5ac18bbce |
| vv_bulk_off | 08717775819554 | en:iceland | Needs Verification | Vegan | 5e2f866a8a196fd3137da18b485a436f |
| vv_bulk_usda | 00026662785024 | en:united-states | Needs Verification | Vegan | daf0b55e8bdcc8300c0255014f5b080e |
| vv_bulk_usda | 00039153102224 | en:united-states | Needs Verification | Vegan | 31a2fa2ca661d72c1ce66692037b1f40 |
| vv_bulk_usda | 00072431009488 | en:united-states | Needs Verification | Vegan | af1b55afa4e6eee0dbc55f1e5e41ce8b |
| vv_bulk_usda | 00712146000324 | en:united-states | Needs Verification | Vegan | 4f1b1129c0fc94b36f42d56fcddfbfdd |
| vv_bulk_off | 04019339650004 | en:france | Needs Verification | Vegan | 3ca5ae44c0eda4341f63125a6d0b29ca |
| vv_bulk_off | 04019339650004 | en:germany | Needs Verification | Vegan | 9321d0f69e333000b9bfd6a4e432a7d5 |
| vv_bulk_off | 04021851559734 | en:germany | Needs Verification | Vegan | 9cca420e136f2209f702e2949dc2092e |
| vv_bulk_off | 05060769300112 | en:united-kingdom | Needs Verification | Vegan | 3a1e19ab2cb9462b7969ffe92b0765e6 |
| vv_bulk_off | 03217450004428 | en:france | Needs Verification | Vegan | 064d7f50fc4a6dd6bdcdb033ee175c50 |
| vv_bulk_off | 03222476153029 | en:france | Needs Verification | Vegan | 9317271dcea6452ec84b043b6bc11e74 |
| vv_bulk_off | 03222477625723 | en:france | Needs Verification | Vegan | b14ec7cdb6f8dc80342dfa7d3938b6f9 |
| vv_bulk_off | 03350033794436 | en:france | Needs Verification | Vegan | 7cffd21b3a0273f4c9998e5ff1974eff |
| vv_bulk_off | 03564707109635 | en:france | Needs Verification | Vegan | 1e834a1c193f0211db1b49d8417a89ff |
| vv_bulk_off | 03700477663063 | en:france | Not Vegan | Needs Verification | 0c7a74b2298b531d955342abe3e8eba4 |
| vv_bulk_off | 03760159101382 | en:france | Needs Verification | Vegan | 0e2ee17ac7e3418e886b8caf8eb80aca |
| vv_bulk_off | 03760324845080 | en:france | Needs Verification | Vegan | 33f2ede4ac7c7d5ae574becd18ee067f |
| vv_bulk_off | 03760325483427 | en:france | Needs Verification | Vegan | c510dff4c8da7700335c2239822cbf5b |
| vv_bulk_off | 03770002981344 | en:france | Needs Verification | Vegan | dbe995d1a40212e83fa17e201a113681 |
| vv_bulk_off | 08718907469920 | en:netherlands | Vegan | Needs Verification | 123096f94b3c75117e4d11c64dfc01e4 |
| vv_bulk_off | 00795505782215 | en:netherlands | Vegan | Needs Verification | a43c4a8e5cb1a9ae151a5699344d85d9 |
| vv_bulk_off | 05028931049009 | en:australia | Vegan | Needs Verification | b98a006a81f12088d10ca1b8b5b4643b |
| vv_bulk_off | 05060385460146 | en:united-kingdom | Vegan | Needs Verification | 494966209232ddbb2071d7d463c7286d |
