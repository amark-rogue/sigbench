# sigbench results

Vectors: 2026-12-05T14:04:27.564Z (msg 100 B). `*` = native code. Numbers = ops/s, median of runs, sequential awaits for async.

- node: node v24.22.1 Intel(R) Xeon(R) Processor
- chromium: chromium 159.0.8154.6 
- firefox: firefox 159.0 
- webkit: webkit 27.2 

| scheme | impl | pub B | sig B | verify/s Node | Chromium | Firefox | WebKit | sign/s Node | Chromium | lib min KB | lib gz KB | Cross-verified (Node↔C/F/W) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ECDSA P-256 / SHA-256 | noble-js | 65 | 64 | 583 | 1,299 | 615 | 1,355 | 2,283 | 4,565 | 39.8 | 15.1 | ✓/✓/✓ |
| ECDSA P-256 / SHA-256 | webcrypto* | 65 | 64 | 9,174 | 15,131 | 6,144 | 10,667 | 23,103 | 27,197 | 0 | 0 | ✓/✓/✓ |
| ECDSA P-256 / SHA-256 | node:crypto* | 65 | 64 | 14,004 | – | – | – | 37,891 | – | 0 | 0 | Node-only impl; its sigs ✓/✓/✓ |
| ECDSA P-384 / SHA-384 | noble-js | 97 | 96 | 200 | 668 | 296 | 514 | 913 | 2,770 | 42.8 | 16.5 | ✓/✓/✓ |
| ECDSA P-384 / SHA-384 | webcrypto* | 97 | 96 | 1,285 | 3,030 | 1,086 | 2,290 | 1,266 | 2,924 | 0 | 0 | ✓/✓/✓ |
| ECDSA P-384 / SHA-384 | node:crypto* | 97 | 96 | 1,802 | – | – | – | 1,562 | – | 0 | 0 | Node-only impl; its sigs ✓/✓/✓ |
| ECDSA P-521 / SHA-512 | noble-js | 133 | 132 | 112 | 349 | 147 | 219 | 624 | 1,638 | 43.0 | 16.6 | ✓/✓/✓ |
| ECDSA P-521 / SHA-512 | webcrypto* | 133 | 132 | 645 | 1,206 | 647 | 2,096 | 526 | 1,193 | 0 | 0 | ✓/✓/✓ |
| ECDSA P-521 / SHA-512 | node:crypto* | 133 | 132 | 849 | – | – | – | 689 | – | 0 | 0 | Node-only impl; its sigs ✓/✓/✓ |
| ECDSA secp256k1 / SHA-256 | noble-js | 65 | 64 | 827 | 3,220 | 1,006 | 2,584 | 2,285 | 6,087 | 40.6 | 15.5 | ✓/✓/✓ |
| ECDSA secp256k1 / SHA-256 | node:crypto* | 65 | 64 | 3,847 | – | – | – | 3,536 | – | 0 | 0 | Node-only impl; its sigs ✓/✓/✓ |
| Schnorr secp256k1 (BIP-340) | noble-js | 32 | 64 | 817 | 2,835 | 960 | 2,335 | 501 | 1,648 | 31.9 | 12.7 | ✓/✓/✓ |
| Ed25519 | noble-js | 32 | 64 | 876 | 3,382 | 956 | 2,128 | 1,821 | 5,316 | 32.8 | 13.3 | ✓/✓/✓ |
| Ed25519 | tweetnacl-js | 32 | 64 | 76 | 158 | 259 | 260 | 134 | 315 | 32.8 | 11.1 | ✓/✓/✓ |
| Ed25519 | webcrypto* | 32 | 64 | 8,889 | 22,419 | 10,974 | 7,874 | 21,588 | 43,117 | 0 | 0 | ✓/✓/✓ |
| Ed25519 | node:crypto* | 32 | 64 | 10,739 | – | – | – | 32,648 | – | 0 | 0 | Node-only impl; its sigs ✓/✓/✓ |
| Ed448 | noble-js | 57 | 114 | 303 | 799 | 396 | 593 | 822 | 1,960 | 31.4 | 12.0 | ✓/✓/✓ |
| Ed448 | webcrypto* | 57 | 114 | 3,689 | – | – | – | 4,621 | – | 0 | 0 | Node-only impl; its sigs ✓/✓/✓ |
| Ed448 | node:crypto* | 57 | 114 | 5,614 | – | – | – | 6,539 | – | 0 | 0 | Node-only impl; its sigs ✓/✓/✓ |
| RSA-PSS 2048 / SHA-256 | webcrypto* | 294 | 256 | 27,205 | 56,200 | 17,872 | 21,467 | 2,276 | 2,081 | 0 | 0 | ✓/✓/✓ |
| RSA-PSS 2048 / SHA-256 | node:crypto* | 294 | 256 | 47,226 | – | – | – | 3,702 | – | 0 | 0 | Node-only impl; its sigs ✓/✓/✓ |
| RSA-PSS 3072 / SHA-256 | webcrypto* | 422 | 384 | 17,700 | 30,240 | 12,365 | 15,209 | 985 | 677 | 0 | 0 | ✓/✓/✓ |
| RSA-PSS 3072 / SHA-256 | node:crypto* | 422 | 384 | 26,445 | – | – | – | 1,469 | – | 0 | 0 | Node-only impl; its sigs ✓/✓/✓ |
| RSA-PSS 4096 / SHA-256 | webcrypto* | 550 | 512 | 11,639 | 18,004 | 8,466 | 10,309 | 547 | 293 | 0 | 0 | ✓/✓/✓ |
| RSA-PSS 4096 / SHA-256 | node:crypto* | 550 | 512 | 15,495 | – | – | – | 677 | – | 0 | 0 | Node-only impl; its sigs ✓/✓/✓ |
| RSASSA-PKCS1 2048 / SHA-256 | webcrypto* | 294 | 256 | 28,682 | 59,413 | 16,129 | 22,104 | 2,228 | 2,098 | 0 | 0 | ✓/✓/✓ |
| RSASSA-PKCS1 2048 / SHA-256 | node:crypto* | 294 | 256 | 50,161 | – | – | – | 3,576 | – | 0 | 0 | Node-only impl; its sigs ✓/✓/✓ |
| RSASSA-PKCS1 3072 / SHA-256 | webcrypto* | 422 | 384 | 18,070 | 31,377 | 11,940 | 15,905 | 1,041 | 609 | 0 | 0 | ✓/✓/✓ |
| RSASSA-PKCS1 3072 / SHA-256 | node:crypto* | 422 | 384 | 27,409 | – | – | – | 1,427 | – | 0 | 0 | Node-only impl; its sigs ✓/✓/✓ |
| RSASSA-PKCS1 4096 / SHA-256 | webcrypto* | 550 | 512 | 11,482 | 18,818 | 8,024 | 10,811 | 554 | 288 | 0 | 0 | ✓/✓/✓ |
| RSASSA-PKCS1 4096 / SHA-256 | node:crypto* | 550 | 512 | 16,579 | – | – | – | 712 | – | 0 | 0 | Node-only impl; its sigs ✓/✓/✓ |
| BLS12-381 (G1 pk, G2 sig, single verify) | noble-js | 48 | 96 | 40 | 105 | 41 | 70 | 62 | 167 | 72.6 | 26.3 | ✓/✓/✓ |
| BLS12-381 (G1 pk, G2 sig, single verify) | blst-native* | 48 | 96 | 1,224 | – | – | – | 3,116 | – | 0 | 0 | Node-only impl; its sigs ✓/✓/✓ |
| BLS12-381 aggregate-verify 100 sigs, same msg (1 op = 100 sigs) | noble-js | 48 | 96 | 7.7 | 21 | 8.9 | 13 | 0.67 | 1.7 | 72.6 | 26.3 | ✓/✓/✓ |
| BLS12-381 aggregate-verify 100 sigs, same msg (1 op = 100 sigs) | blst-native* | 48 | 96 | 990 | – | – | – | 31 | – | 0 | 0 | Node-only impl; its sigs ✓/✓/✓ |
| ML-DSA-44 (FIPS 204) | noble-js | 1312 | 2420 | 1,201 | 1,183 | 575 | 794 | 269 | 261 | 22.9 | 9.0 | ✓/✓/✓ |
| ML-DSA-44 (FIPS 204) | webcrypto* | 1312 | 2420 | 8,086 | 26,689 | – | – | 1,539 | 7,211 | 0 | 0 | ✓/n/a/n/a |
| ML-DSA-44 (FIPS 204) | liboqs-wasm | 1312 | 2420 | 16,288 | 17,194 | 13,008 | 11,852 | 4,522 | 4,852 | 61.9 | 22.4 | ✓/✓/✓ |
| ML-DSA-44 (FIPS 204) | node:crypto* | 1312 | 2420 | 11,073 | – | – | – | 2,274 | – | 0 | 0 | Node-only impl; its sigs ✓/✓/✓ |
| ML-DSA-65 (FIPS 204) | noble-js | 1952 | 3309 | 723 | 726 | 391 | 463 | 167 | 164 | 22.9 | 9.0 | ✓/✓/✓ |
| ML-DSA-65 (FIPS 204) | webcrypto* | 1952 | 3309 | 4,983 | 19,621 | – | – | 981 | 4,308 | 0 | 0 | ✓/n/a/n/a |
| ML-DSA-65 (FIPS 204) | liboqs-wasm | 1952 | 3309 | 10,910 | 9,720 | 9,270 | 6,861 | 3,060 | 2,938 | 63.7 | 22.6 | ✓/✓/✓ |
| ML-DSA-65 (FIPS 204) | node:crypto* | 1952 | 3309 | 7,408 | – | – | – | 1,520 | – | 0 | 0 | Node-only impl; its sigs ✓/✓/✓ |
| ML-DSA-87 (FIPS 204) | noble-js | 2592 | 4627 | 488 | 393 | 237 | 329 | 150 | 130 | 22.9 | 9.0 | ✓/✓/✓ |
| ML-DSA-87 (FIPS 204) | webcrypto* | 2592 | 4627 | 3,450 | 12,075 | – | – | 973 | 3,929 | 0 | 0 | ✓/n/a/n/a |
| ML-DSA-87 (FIPS 204) | liboqs-wasm | 2592 | 4627 | 6,207 | 6,029 | 5,602 | 4,512 | 2,383 | 2,337 | 64.3 | 22.8 | ✓/✓/✓ |
| ML-DSA-87 (FIPS 204) | node:crypto* | 2592 | 4627 | 4,607 | – | – | – | 1,207 | – | 0 | 0 | Node-only impl; its sigs ✓/✓/✓ |
| SLH-DSA-SHA2-128s (FIPS 205) | noble-js | 32 | 7856 | 692 | 346 | 253 | 600 | 0.74 | 0.38 | 21.1 | 8.4 | ✓/✓/✓ |
| SLH-DSA-SHA2-128s (FIPS 205) | liboqs-wasm | 32 | 7856 | 2,063 | 2,133 | 2,048 | 1,884 | 1.8 | 2.0 | 93.6 | 26.2 | ✓/✓/✓ |
| SLH-DSA-SHA2-128s (FIPS 205) | node:crypto* | 32 | 7856 | 3,431 | – | – | – | 3.5 | – | 0 | 0 | Node-only impl; its sigs ✓/✓/✓ |
| SLH-DSA-SHA2-128f (FIPS 205) | noble-js | 32 | 17088 | 216 | 131 | 87 | 199 | 15 | 8.1 | 21.1 | 8.4 | ✓/✓/✓ |
| SLH-DSA-SHA2-128f (FIPS 205) | liboqs-wasm | 32 | 17088 | 714 | 731 | 675 | 664 | 42 | 44 | 93.6 | 26.2 | ✓/✓/✓ |
| SLH-DSA-SHA2-128f (FIPS 205) | node:crypto* | 32 | 17088 | 1,223 | – | – | – | 82 | – | 0 | 0 | Node-only impl; its sigs ✓/✓/✓ |
| SLH-DSA-SHAKE-128s (FIPS 205) | noble-js | 32 | 7856 | 123 | 117 | 47 | 133 | 0.13 | 0.11 | 20.0 | 7.7 | ✓/✓/✓ |
| SLH-DSA-SHAKE-128s (FIPS 205) | liboqs-wasm | 32 | 7856 | 1,242 | 1,334 | 1,315 | 1,198 | 1.3 | 1.4 | 92.8 | 25.9 | ✓/✓/✓ |
| SLH-DSA-SHAKE-128s (FIPS 205) | node:crypto* | 32 | 7856 | 1,495 | – | – | – | 1.5 | – | 0 | 0 | Node-only impl; its sigs ✓/✓/✓ |
| SLH-DSA-SHAKE-128f (FIPS 205) | noble-js | 32 | 17088 | 46 | 39 | 17 | 52 | 2.7 | 2.4 | 20.0 | 7.7 | ✓/✓/✓ |
| SLH-DSA-SHAKE-128f (FIPS 205) | liboqs-wasm | 32 | 17088 | 508 | 463 | 376 | 396 | 30 | 29 | 92.8 | 25.9 | ✓/✓/✓ |
| SLH-DSA-SHAKE-128f (FIPS 205) | node:crypto* | 32 | 17088 | 533 | – | – | – | 29 | – | 0 | 0 | Node-only impl; its sigs ✓/✓/✓ |
| Falcon-512 (FN-DSA) | noble-js | 897 | 655 | 1,678 | 1,694 | 1,833 | 1,792 | 311 | 406 | 79.1 | 26.7 | ✓/✓/✓ |
| Falcon-512 (FN-DSA) | liboqs-wasm | 897 | 655 | 24,689 | 24,735 | 20,067 | 21,696 | 311 | 306 | 136.8 | 54.2 | ✓/✓/✓ |
| Falcon-1024 (FN-DSA) | noble-js | 1793 | 1267 | 798 | 796 | 736 | 802 | 160 | 196 | 79.1 | 26.7 | ✓/✓/✓ |
| Falcon-1024 (FN-DSA) | liboqs-wasm | 1793 | 1267 | 12,546 | 12,231 | 9,852 | 10,444 | 143 | 138 | 137.0 | 54.2 | ✓/✓/✓ |
| Falcon-512 padded | noble-js | 897 | 666 | 1,710 | 1,701 | 1,541 | 1,744 | 341 | 412 | 79.1 | 26.7 | ✓/✓/✓ |
| Falcon-512 padded | liboqs-wasm | 897 | 666 | 25,029 | 24,302 | 19,078 | 22,599 | 312 | 294 | 136.9 | 54.3 | ✓/✓/✓ |
| Falcon-1024 padded | noble-js | 1793 | 1280 | 816 | 771 | 725 | 780 | 157 | 187 | 79.1 | 26.7 | ✓/✓/✓ |
| Falcon-1024 padded | liboqs-wasm | 1793 | 1280 | 11,315 | 12,124 | 9,732 | 10,912 | 141 | 141 | 137.1 | 54.3 | ✓/✓/✓ |

## Async WebCrypto batched (Promise.all of 32)

| scheme | impl | verify/s Node (batch32) | Chromium (batch32) | Firefox (batch32) | WebKit (batch32) |
|---|---|---|---|---|---|
| ECDSA P-256 / SHA-256 | webcrypto | 49,649 | 15,101 | 14,610 | 14,567 |
| ECDSA P-384 / SHA-384 | webcrypto | 6,981 | 3,069 | 2,569 | 2,752 |
| ECDSA P-521 / SHA-512 | webcrypto | 3,102 | 1,209 | 1,546 | 2,400 |
| Ed25519 | webcrypto | 37,397 | 22,383 | 26,998 | 10,428 |
| Ed448 | webcrypto | 22,037 | – | – | – |
| RSA-PSS 2048 / SHA-256 | webcrypto | 145,480 | 57,994 | 37,120 | 43,940 |
| RSA-PSS 3072 / SHA-256 | webcrypto | 88,451 | 30,814 | 28,320 | 23,129 |
| RSA-PSS 4096 / SHA-256 | webcrypto | 54,069 | 18,204 | 17,716 | 14,560 |
| RSASSA-PKCS1 2048 / SHA-256 | webcrypto | 161,017 | 62,059 | 37,187 | 48,357 |
| RSASSA-PKCS1 3072 / SHA-256 | webcrypto | 85,637 | 31,904 | 26,362 | 26,240 |
| RSASSA-PKCS1 4096 / SHA-256 | webcrypto | 55,693 | 18,800 | 17,397 | 15,208 |
| ML-DSA-44 (FIPS 204) | webcrypto | 40,031 | 29,395 | – | – |
| ML-DSA-65 (FIPS 204) | webcrypto | 26,967 | 19,336 | – | – |
| ML-DSA-87 (FIPS 204) | webcrypto | 17,658 | 12,551 | – | – |

## Skipped / unavailable

- chromium: ed448/webcrypto: init: Failed to execute 'importKey' on 'SubtleCrypto': Algorithm: Unrecognized name
- firefox: ed448/webcrypto: init: Operation is not supported
- firefox: mldsa44/webcrypto: init: Operation is not supported
- firefox: mldsa65/webcrypto: init: Operation is not supported
- firefox: mldsa87/webcrypto: init: Operation is not supported
- webkit: ed448/webcrypto: init: The operation is not supported.
- webkit: mldsa44/webcrypto: init: Argument 1 ('format') to SubtleCrypto.importKey must be one of: "raw", "spki", "pkcs8", "jwk"
- webkit: mldsa65/webcrypto: init: Argument 1 ('format') to SubtleCrypto.importKey must be one of: "raw", "spki", "pkcs8", "jwk"
- webkit: mldsa87/webcrypto: init: Argument 1 ('format') to SubtleCrypto.importKey must be one of: "raw", "spki", "pkcs8", "jwk"
