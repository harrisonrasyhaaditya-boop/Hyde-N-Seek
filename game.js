/* ============================================================
   CONFIG - semua angka balancing ada di sini
   ============================================================ */
const CFG = {
  STEP_OPTIONS: [25, 50, 70],   // jumlah langkah (random, disembunyikan dari player)
  HUNTER_TIME: 10,              // detik jadi hunter
  HINT_TIME: 3.5,               // lama teks hint tampil
  HINT_TEXT: 'What is this... feeling...',
  SPEED: 3, BOOST_SPEED: 5, BOOST_TIME: 5,   // unit(tile)/detik
  ENEMY_BOOST_BONUS: 1.5,       // tambahan speed enemy saat ambil boost (speed dasar per level di LEVELS)
  LIVES: 3, INVULN: 1.5, HIT_R: 0.65,
  SCORE: { kill: 100, boost: 25, phase: 50, win: 200 }
};

/* ============================================================
   MAZE (maze.js) - # dinding, P player, E enemy, B boost
   ============================================================ */
const LEVELS = [
  { name: 'The Beginning', enemySpeed: 2.5, img: 'level1.png',
    w: 946, h: 546, ox: 32.8, oy: 38.5, cw: 46.36, ch: 35.47,   // ukuran canvas + grid BFS enemy (px)
    ms: 2, mw: 473, mh: 273,   // mask tabrakan player per-piksel (1 bit/sel 2px, base64)
    mask: '8P8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/j/w/x8AAAAAAAAAAAAAAAAA4P//HwAAAAAAAAAAAAAAAAAAAAAAAACA//9/AAAAAAAAAAAAAAAAAMD/f+D/PwAAAAAAAAAAAAAAAADg//8/AAAAAAAAAAAAAAAAAAAAAAAAAAD///8BAAAAAAAAAAAAAAAAgP//wf9/AAAAAAAAAAAAAAAAAMD///8AAAAAAAAAAAAAAAAAAAAAAAAAAP///wMAAAAAAAAAAAAAAAAA//+D//8AAAAAAAAAAAAAAAAAgP///wEAAAAAAAAAAAAAAAAAAAAAAAAA/v//BwAAAAAAAAAAAAAAAAD+/wf//wEAAAAAAAAAAAAAAAAA////AwAAAAAAAAAAAAAAAAAAAAAAAAD8//8PAAAAAAAAAAAAAAAAAPz/D/7/AwAAAAAAAAAAAAAAAAD+//8HAAAAAAAAAAAAAAAAAAAAAAAAAPj//x8AAAAAAAAAAAAAAAAA+P+f//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////8fAAAAAAAAAAAA//8/AID///8BAAAAAAAAAMD//wcAAAAAAAAAAP7//wcAAP6P/wMAAAAAAAAA8P///z8AAAAAAAAAAAD+/wMAAP///wMAAAAAAAAAAP//AwAAAAAAAAAA/P//DwAAwB8AAAAAAAAAAADg////fwAAAAAAAAAAAAAAAAAA/v//BwAAAAAAAAAAAAAAAAAAAAAAAAD4//8fAAAAAAAAAAAAAAAAAMD/////AAAAAAAAAAAAAAAAAAD8//8PAAAAAAAAAAAAAAAAAAAAAAAAAPD//z8AAAAAAAAAAAAAAAAAgP////8BAAAAAAAAAAAAAAAAAPj//x8AAAAAAAAAAAAAAAAAAAAAAAAA4P//fwAAAAAAAAAAAAAAAAAA/////wMAAAAAAAAAAAAAAAAA8P//PwAAAAAAAAAAAAAAAAAAAAAAAADA////AAAAAAAAAAAAAAAAAAD+////BwAAAAAAAAAAAAAAAADg//9/AAAAAAAAAAAAAAAAAAAAAAAAAID///8BAAAAAAAAAAAAAAAAAPz///8PAAAAAAAAAAAAAAAAAMD///8AAAAAAAAAAAAAAAAAAAAAAAAAAP///wMAAAAAAAAAAAAAAAAA+P///x8AAAAAAAAAAAAAAAAAgP///wEAAAAAAAAAAAAAAAAAAAAAAAAA/v//BwAAAAAAAAAAAAAAAADw////PwAAAAAAAAAAAAAAAAAA////AwAAAAAAAAAAAAAAAAAAAAAAAAD8//8PAAAAAAAAAAAAAAAAAOD///9/AAAAAAAAAAAAAAAAAAD+//8HAAAAAAAAAAAAAAAAAAAAAAAAAPj//x8AAAAAAAAAAAAAAAAAwP////8AAAAAAAAAAAAAAAAAAPz//w8AAAAAAAAAAAAAAAAAAAAAAAAA8P//PwAAAAAAAAAAAAAAAACA/////wEAAAAAAAAAAAAAAAAA+P//HwAAAAAAAAAAAAAAAAAAAAAAAADg//9/AAAAAAAAAAAAAAAAAAD/////AwAAAAAAAAAAAAAAAAD4//9/AAAAAAAAAAAAAAAAAAAAAAAAAPD///8AAAAAAAAAAAAAAAAAAP7///8HAAD+//////8AAID//////////////////wcAAPz/////////////////PwAAwP//////DwAA/P///w8AAP7//////wEAgP//////////////////HwAA/P//////////////////AQCA//////9/AAD4////HwAA/P//////AwAA//////////////////8/AAD4//////////////////8DAID///////8AAPD///8/AAD4//////8HAAD+/////////////////38AAPD//////////////////wcAAP///////wEA4P///38AAPD//////w8AAPz//wcAAP///////////wAA4P//////////HwAA+P//DwAA/v//////AwDA/////wAA4P//////HwAA/P//DwAA/v//////////AQDA//////////8/AADw//8fAAD8//////8HAID/////AQDA//////8/AAD4//8fAAD8//////////8DAID//////////38AAOD//z8AAPj//////w8AAP////8DAID//////38AAPD//z8AAPj//////////wcAAP///////////wAAwP//fwAA8P//////HwAA/v///wcAAP///////wAA4P//fwAA8P//////////DwAA/v//////////AQCA////AADg//////8/AAD8////DwAA/v//////AQDA////AADg//////////8fAAD8//////////8DAAD///8BAMD//////38AAPj///8fAAD8//////8DAID///8BAMD//////////z8AAPj//////////wcAAP7//wMAgP///////wAA8P///z8AAPj//////wcAAP///wMAgP//////////fwAA8P//////////DwAA/P//BwAA////////AQDg////fwAA8P//////DwAA/v//BwAA////////////AADg//////////8fAAD4//8PAAD+//////8DAMD/////AADg//////8fAAD8//8PAAD+//////////8BAMD//////////z8AAPD//x8AAPz//////wcAgP////8BAMD//////z8AAPj//x8AAPz//////////wMAgP//////////fwAA4P//PwAA+P//////DwAA/////wMAgP//////fwAA8P//PwAA+P//////////BwAA////////////AADA//9/AADw//////8fAAD+////BwAA////////AADg//9/AADw//////////8PAAD+//////////8BAID///8AAOD//////z8AAPz///8PAAD+//////8BAMD///8AAOD//////////x8AAPz//////////wMAAP///wEAwP//////fwAA+P///x8AAPz//////wMAgP///wEAwP//////////PwAA+P//////////BwAA/v//AwCA////////AADw////PwAA+P//////BwAA////AwCA//////////9/AADw//////////8PAAD8//8HAAD///////8BAOD///9/AADw//////8PAAD+//8HAAD///////////8AAOD//////////x8AAPj//w8AAP7//////wMAwP////8AAOD//////x8AAPz//w8AAPz//////////wEAwP//////////PwAA8P//HwAA/P//////BwCA/////wEAwP//////HwAA+P//HwAA8P//////////AQAA//////////8/AADA//8fAAD4//////8HAAD/////AwCA////AwAAAADw//8/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPD//z8AAAAAAP7///8HAAD///8BAAAAAOD//38AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4P//fwAAAAAA/P///w8AAP7//wMAAAAAwP///wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADA////AAAAAAD4////fwAA/P//BwAAAACA////AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAID///8BAAAAAPD/////AAD4//8PAAAAAAD///8DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///wMAAAAA4P////8BAPD//x8AAAAAAP7//wcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v//BwAAAADA/////wMA4P//PwAAAAAA/P//DwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD8//8PAAAAAID/////BwDA//9/AAAAAAD4//8fAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPj//x8AAAAAAP////8PAID///8AAAAAAPD//z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8P//PwAAAAAA/v///x8AAP///wEAAAAA4P//fwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADg//9/AAAAAAD8////PwAA/v//AwAAAADA////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMD///8AAAAAAPj///9/AAD8//8HAAAAAID///8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgP///wEAAAAA8P////8AAPj//w8AAAAAAP7//wMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////AwAAAADg/////wEA8P//HwAA8P//////BwAA/P////////////////////////////////8HAAD+//////8BAMD/////AQDg//8/AADw//////8PAAD8/////////////////////////////////x8AAPz//////wcAgP////8BAMD//38AAPD//////x8AAPj/////////////////////////////////PwAA+P//////DwAA/////wMAgP///wAA4P//////PwAA8P////////////////////////////////9/AADw//////8fAAD/////BwAA////AQDA//////9/AADw//////////////////////////////////8AAOD//////z8AAP7///8PAAD+//8DAID///////8AAOD//////////////////////////////////wEAwP//////fwAA/v///x8AAPz//wcAAP///////wEAwP//////////////////////////////////AwCA////////AAD8////PwAA+P//DwAA/v//////AwCA//////////////////////////////////8HAAD///////8BAPj///9/AADw//8fAAD8//////8HAAD//////////////////////////////////w8AAP7//////wMA8P////8AAOD//z8AAPj//////w8AAP7/////////////////////////////////HwAA/P//////BwDg/////wEAwP//fwAA8P//////HwAA/P////////////////////////////////8/AAD4//////8PAMD/////AwCA////AADg//////8/AAD4/////////////////////////////////38AAPD//////x8AgP////8HAAD///8BAMD//////38AAPD//////////////////////////////////wAA4P//////PwAA/////w8AAP7//wMAgP///////wAA4P//////////////////////////////////AQDA//////9/AAD+////HwAA/P//BwAA////////AQDA//////////////////////////////////8DAID///////8AAPz///8/AAD4//8PAAD+//////8DAID//////////////////////////////////wcAAP///////wEA+P///38AAPD//x8AAPz//////wcAAP//////////////////////////////////DwAA/v//////AwDw/////wAA4P//PwAA+P//////DwAA/v////////////////////////////////8fAAD8//////8HAOD/////AQDA//9/AADw//////8fAAD8/////////////////////////////////z8AAPj//////w8AwP////8DAID///8AAOD//////z8AAPj/////////////////////////////////fwAA8P//////HwCA/////wcAAP///wEAwP//////fwAA4P//////////////////////////////////AADg//////8/AAD/////DwAA/v//AwAA////////AADA//////////////////////////////////8BAID//////38AAPj///8fAAD4//8DAAD8//////8AAAD//////////////////////////////////wEAAP//////fwAA8P///z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADg////fwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMD/////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgP////8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////wMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+////BwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPz///8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+P///x8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADw////PwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOD///9/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwP////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACA/////wEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/////AwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP7///8HAAD+/////38AAID//////////x8AAPD//////////wMAAP7/////////fwAAwP//////HwAA/P///w8AAP7//////wEAgP//////////fwAA8P//////////BwAA/v//////////AQCA//////9/AAD4////HwAA/P//////AwAA////////////AADg//////////8fAAD8//////////8DAID///////8AAPz///8/AAD4//////8HAAD+//////////8BAMD//////////z8AAPj//////////wcAAP///////wEA+P///38AAPD//////w8AAPz//////////wMAgP//////////fwAA8P//////////DwAA/v//////AwDw/////wAA4P//////HwAA+P//////////BwAA////////////AADg//////////8fAAD8//////8HAOD/////AQDA//////8/AADw//////////8PAAD+//////////8BAMD//////////z8AAPj//////w8AwP////8DAID//////38AAOD//////////x8AAPz//////////wMAgP//////////fwAA8P//////HwCA/////wcAAP///////wAAwP//////////PwAA+P//////////BwAA////////////AADg//////8/AAD/////DwAA/v//////AQCA//////////9/AADw//////////8PAAD+//////////8BAMD//////38AAP7///8fAAD8//////8DAAD///////////8AAOD//////////x8AAPz//////////wMAgP///////wAA/P///z8AAPj//////wcAAP7//////////wEAwP//////////PwAA+P//////////BwAA////////AQD4////fwAA8P//////DwAA/P//////////AwCA//////////9/AADw//////////8PAAD+//////8DAPD/////AADg//////8fAAD4//////////8HAAD///////////8AAOD//////////x8AAPz//////wcA4P////8BAMD//////z8AAPD//////////w8AAP7//////////wEAwP//////////PwAA+P//////DwDA/////wMAgP//////fwAA4P//////////HwAA/P//////////AwCA//////////9/AADw//////8fAID/////BwAA////////AADA//////////8/AAD4//////////8HAAD///////////8AAOD//////z8AAP////8PAAD+//////8BAID//////////38AAPD//////////w8AAP7//////////wEAwP//////fwAA/v///x8AAPz//////wMAAP///////////wAA4P//////////HwAA/P//////////AwCA////////AAD8////PwAA+P//////BwAA/v//////////AQDA//////////8/AAD4//////////8HAAD///////8BAPj///9/AADw//////8PAAD8//////////8DAID//////////38AAPD//////////w8AAP7//////wMA8P////8AAOD//////x8AAPj//////////wMAAP//////////fwAA4P//////////HwAA+P//////AwDg/////wEAAAAAAAAAAAAA8P//fwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD8//8/AAAAAAAAAAAAAMD/////AwAAAAAAAAAAAADg//8/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMD//38AAAAAAAAAAAAAgP////8HAAAAAAAAAAAAAMD//38AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgP///wAAAAAAAAAAAAAA/////w8AAAAAAAAAAAAAgP///wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA////AQAAAAAAAAAAAAD+////HwAAAAAAAAAAAAAA////AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+//8DAAAAAAAAAAAAAPz///8/AAAAAAAAAAAAAAD+//8DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPz//wcAAAAAAAAAAAAA+P///38AAAAAAAAAAAAAAPz//wcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+P//DwAAAAAAAAAAAADw/////wAAAAAAAAAAAAAA+P//DwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADw//8fAAAAAAAAAAAAAOD/////AQAAAAAAAAAAAADw//8fAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOD//z8AAAAAAAAAAAAAwP////8DAAAAAAAAAAAAAOD//z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwP//fwAAAAAAAAAAAACA/////wcAAAAAAAAAAAAAwP//fwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACA////AAAAAAAAAAAAAAD/////DwAAAAAAAAAAAACA////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD///8BAAAAAAAAAAAAAP7///8fAAAAAAAAAAAAAAD///8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP7//wMAAAAAAAAAAAAA/P///z8AAAAAAAAAAAAAAP7//wMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/P//BwAAAAAAAAAAAAD4////fwAAwP//////BwAA/P//////////AAAA//////////8fAADA//////////8PAAD4//////8AAPD/////AADg//////8fAAD4//////////8DAAD//////////38AAMD//////////x8AAPj//////wMA4P////8BAMD//////z8AAPD//////////w8AAP7//////////wAAwP//////////PwAA+P//////DwDA/////wMAgP//////fwAA4P//////////HwAA/P//////////AQCA//////////9/AADw//////8fAID/////BwAA////////AADA//////////8/AAD4//////////8DAAD///////////8AAOD//////z8AAP////8PAAD+//////8BAID//////////38AAPD//////////w8AAP7//////////wEAwP//////fwAA/v///x8AAPz//////wMAAP///////////wAA4P//////////HwAA/P//////////AwCA////////AAD8////PwAA+P//////BwAA/v//////////AQDA//////////8/AAD4//////////8HAAD///////8BAPj///9/AADw//////8PAAD8//////////8DAID//////////38AAPD//////////w8AAP7//////wMAwP////8AAOD//////x8AAPj//////////wcAAP///////////wAA4P//////////HwAA/P//////BwCA/////wEAwP//////PwAA8P//////////DwAA/v//////////AQDA//////////8/AAD4//////8PAAD/////AwCA//////9/AADg//////////8fAAD8//////////8DAID//////////38AAPD//////x8AAP7///8HAAD///////8AAMD//////////z8AAPj//////////wcAAP///////////wAA4P//////PwAA/P///w8AAP7//////wEAgP//////////fwAA8P//////////DwAA/v//////////AQDA//////9/AAD4////HwAA/P//////AwAA////////////AADg//////////8fAAD8//////////8DAID///////8AAPD///8/AAD4//////8HAAD+//////////8BAMD//////////z8AAPj//////////wcAAP///////wEA4P///38AAPD//////w8AAPz//////////wMAgP//////////fwAA8P//////////DwAA/v//////AwDA/////wAA4P//////HwAA+P//////////BwAA////////////AADg//////////8fAAD8//////8HAID/////AQDA//////8/AADw//////////8PAAD+//////////8BAMD//////////z8AAPj//////w8AAP////8DAID//////38AAOD//////////x8AAPz//////////wMAgP//////////fwAA8P//////HwAA/v///wcAAP///////wAAwP//////////PwAA+P//////////BwAA////////////AADg//////8/AAD8////DwAA/P//////AQCA//////////8/AADw//////////8HAAD+//////////8AAID//////x8AAPj///8fAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8P///z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADg////fwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMD/////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgP////8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////wMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+////BwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPz///8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+P///x8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADw////PwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOD///9/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwP////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACA/////wEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/////AwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP7///8HAAD+//8AAID//////z8AAMD/////////////////////////////////fwAAwP//////HwAA/P///w8AAP7//wMAAP///////wAAwP//////////////////////////////////AQDA//////9/AAD4////HwAA/P//BwAA////////AQDA//////////////////////////////////8DAID///////8AAPD///8/AAD4//8PAAD+//////8DAID//////////////////////////////////wcAAP///////wEA4P///38AAPD//x8AAPz//////wcAAP//////////////////////////////////DwAA/v//////AwDA/////wAA4P//PwAA+P//////DwAA/v////////////////////////////////8fAAD8//////8HAID/////AQDA//9/AADw//////8fAAD8/////////////////////////////////z8AAPj//////w8AAP////8DAID///8AAOD//////z8AAPj/////////////////////////////////fwAA8P//////HwAA/v///wcAAP///wEAwP//////fwAA8P//////////////////////////////////AADg//////8/AAD8////DwAA/v//AwCA////////AADg//////////////////////////////////8BAMD//////38AAPj///8fAAD8//8HAAD///////8BAMD//////////////////////////////////wMAgP///////wAA8P///z8AAPj//w8AAP7//////wMAgP//////////////////////////////////BwAA////////AQDg////fwAA8P//HwAA/P//////BwAA//////////////////////////////////8PAAD+//////8DAMD/////AADg//8/AAD4//////8PAAD+/////////////////////////////////x8AAPz//////wcAgP////8BAMD//38AAPD//////x8AAPz/////////////////////////////////PwAA+P//////DwAA/////wMAgP///wAA4P//////PwAA+P////////////////////////////////9/AADw//////8fAAD+////BwAA////AQDA//////9/AADw//////////////////////////////////8AAOD//////z8AAPz///8PAAD+//8DAID///////8AAOD//////////////////////////////////wEAwP//////fwAA+P///x8AAPz//wcAAP///////wEAwP//////////////////////////////////AwCA////////AADw////PwAA+P//DwAA/v//////AwCA//////////////////////////////////8HAAD///////8BAOD///9/AADw//8fAAD8//////8HAAD+/////////////////////////////////w8AAP7//////wEAwP////8AAOD//z8AAAAAAPz//w8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/P//DwAAAACA/////wEAwP//fwAAAAAA+P//HwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4//8fAAAAAAD/////AwCA////AAAAAADg//8/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPD//x8AAAAAAP7///8HAAD///8BAAAAAMD//38AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA4P//PwAAAAAA/P///w8AAP7//wMAAAAAgP///wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADA//9/AAAAAAD4////HwAA/P//BwAAAAAA////AQAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAID///8AAAAAAPD///8/AAD4//8PAAAAAAD+//8DAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP///wEAAAAA4P///38AAPD//x8AAAAAAPz//wcAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v//AwAAAADA/////wAA4P//PwAAAAAA+P//DwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD8//8HAAAAAID/////AQDA//9/AAAAAADw//8fAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPj//w8AAAAAAP////8DAID///8AAAAAAOD//z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8P//HwAAAAAA/v///wcAAP///wEAAAAAwP//fwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADg//8/AAAAAAD8////DwAA/v//AwAAAACA////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMD//38AAAAAAPj///8fAAD8//8HAAAAAAD///8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgP///wAAAAAA8P///z8AAPj//////wMAAP7//wMAAP7/////////HwAAwP//////////BwAA+P//AQAA//////9/AADg////fwAA8P//////DwAA/P//BwAA/v//////////AADA//////////8fAAD4//8HAAD+//////8BAMD/////AADg//////8fAAD4//8PAAD8//////////8BAID//////////z8AAPD//x8AAPz//////wcAgP////8BAMD//////z8AAPD//x8AAPj//////////wMAAP//////////fwAA4P//PwAA+P//////DwAA/////wMAgP//////fwAA4P//PwAA8P//////////BwAA/v//////////AADA//9/AADw//////8fAAD+////BwAA////////AADA//9/AADg//////////8PAAD8//////////8BAID///8AAOD//////z8AAPz///8PAAD+//////8BAID///8AAMD//////////x8AAPj//////////wMAAP///wEAwP//////fwAA+P///x8AAPz//////wMAAP///wEAgP//////////PwAA8P//////////BwAA/v//AwCA////////AADw////PwAA+P//////DwAA/v//AwAA//////////9/AADg//////////8PAAD8//8HAAD///////8BAOD///9/AADw//////8fAAD8//8HAAD+//////////8AAMD//////////x8AAPj//w8AAP7//////wMAwP////8AAOD//////z8AAPj//w8AAPz//////////wEAgP//////////PwAA8P//HwAA/P//////BwCA/////wEAwP//////fwAA8P//HwAA+P//////////AwAA//////////9/AADg//8/AAD4//////8PAAD/////AwCA////////AADg//8/AADw//////////8HAAD+//////////8AAMD//38AAPD//////x8AAP7///8HAAD///////8BAMD//38AAOD//////////w8AAPz//////////wEAgP///wAA4P//////PwAA/P///w8AAP7//////wMAgP///wAAwP//////////HwAA+P//////////AwAA////AQDA//////9/AAD4////HwAA/P//////BwAA////AQCA//////////8/AADw//////////8HAAD+//8DAID///////8AAPD///8/AAD4//////8PAAD+//8DAAD//////////38AAOD//////////w8AAPz//wcAAP///////wEA4P///38AAPD//////x8AAPz//wcAAP7//////////wAAwP//////////HwAA+P//DwAA/v//////AwDA/////wAA4P//////PwAA+P//DwAA/P//////////AQCA//////////8/AADw//8fAAD8//////8HAID/////AQDA//////8/AADw//8fAAD4//////////8DAAD//////////38AAOD//z8AAPj//////w8AAP////8DAID//////38AAOD//z8AAPD//////////wcAAP7//////////wAAwP//fwAA8P//////HwAA/v///wcAAP7//////wAAgP//PwAA4P//////////DwAA/P//////////AACA//9/AADA//////8PAAD8////DwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPj///8fAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA8P///z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADg////fwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAMD/////AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAgP////8BAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/////wMAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+////BwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPz///8PAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+P///x8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADw////PwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAOD///9/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAwP////8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAACA/////wEAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAADAHwAAAAAAAAAAAAAAAAD//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////wE=',
    map: [
      ".B...#.......#....E",
      ".##.#.###.###.#.##.",
      ".#..#...........#..",
      ".#.##.#########.##.",
      "...................",
      ".##.###.###.###.##.",
      "....#....P....#....",
      ".##.###.###.###.##.",
      "...................",
      ".#.##.#########.##.",
      ".#..#...........#..",
      ".##.#.###.###.#.##.",
      "E...............B.."
    ] },   // 2 enemy, 2 boost
  { name: 'The Chase', enemySpeed: 3, img: 'level3.png',
    w: 737, h: 549, ox: 27.4, oy: 30.6, cw: 35.92, ch: 36.78,   // ukuran canvas + grid BFS enemy (px)
    ms: 2, mw: 368, mh: 274,   // mask tabrakan player (1 bit/sel 2px, base64) - dari grid layout
    mask: '/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4//8/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+P//PwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPj//z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4//8/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+P//PwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPj//z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4//8/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+P//PwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPj//z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4//8/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+P//PwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPj//z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4//8/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+P//PwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPj//z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4//8/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+P//PwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPj//z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4//8/AAD//////////38AAP7///////////////8fAID//////////////wEA+P//PwAA//////////9/AAD+////////////////HwCA//////////////8BAPj//z8AAP//////////fwAA/v///////////////x8AgP//////////////AQD4//8/AAD//////////38AAP7///////////////8fAID//////////////wEA+P//PwAA//////////9/AAD+////////////////HwCA//////////////8BAPj//z8AAP//////////fwAA/v///////////////x8AgP//////////////AQD4//8/AAD//////////38AAP7///////////////8fAID//////////////wEA+P//PwAA//////////9/AAD+////////////////HwCA//////////////8BAPj//z8AAP//////////fwAA/v///////////////x8AgP//////////////AQD4//8/AAD//////////38AAP7///////////////8fAID//////////////wEA+P//PwAA//////////9/AAD+////////////////HwCA//////////////8BAPj//z8AAP//////////fwAA/v///////////////x8AgP//////////////AQD4//8/AAD//////////38AAP7///////////////8fAID//////////////wEA+P//PwAA//////////9/AAD+////////////////HwCA//////////////8BAPj//z8AAP//////////fwAA/v///////////////x8AgP//////////////AQD4//8/AAD//////////38AAP7///////////////8fAID//////////////wEA+P//PwAA//////////9/AAD+////////////////HwCA//////////////8BAPj//z8AAP//////////fwAA/v///////////////x8AgP//////////////AQD4//8/AAD//////////38AAAAA+P8fAAAAAAAAAAAAAAAAAP7//////38AAAAA+P//PwAA//////////9/AAAAAPj/HwAAAAAAAAAAAAAAAAD+//////9/AAAAAPj//z8AAP//////////fwAAAAD4/x8AAAAAAAAAAAAAAAAA/v//////fwAAAAD4//8/AAD//////////38AAAAA+P8fAAAAAAAAAAAAAAAAAP7//////38AAAAA+P//PwAA//////////9/AAAAAPj/HwAAAAAAAAAAAAAAAAD+//////9/AAAAAPj//z8AAP//////////fwAAAAD4/x8AAAAAAAAAAAAAAAAA/v//////fwAAAAD4//8/AAD//////////38AAAAA+P8fAAAAAAAAAAAAAAAAAP7//////38AAAAA+P//PwAA//////////9/AAAAAPj/HwAAAAAAAAAAAAAAAAD+//////9/AAAAAPj//z8AAP//////////fwAAAAD4/x8AAAAAAAAAAAAAAAAA/v//////fwAAAAD4//8/AAD//////////38AAAAA+P8fAAAAAAAAAAAAAAAAAP7//////38AAAAA+P//PwAA//////////9/AAAAAPj/HwAAAAAAAAAAAAAAAAD+//////9/AAAAAPj//z8AAP//////////fwAAAAD4/x8AAAAAAAAAAAAAAAAA/v//////fwAAAAD4//8/AAD//////////38AAAAA+P8fAAAAAAAAAAAAAAAAAP7//////38AAAAA+P//PwAA//////////9/AAAAAPj/HwAAAAAAAAAAAAAAAAD+//////9/AAAAAPj//z8AAP//////////fwAAAAD4/x8AAAAAAAAAAAAAAAAA/v//////fwAAAAD4//8/AAD//////////38AAAAA+P8fAAAAAAAAAAAAAAAAAP7//////38AAAAA+P//PwAA//////////9/AAAAAPj/HwAAAAAAAAAAAAAAAAD+//////9/AAAAAPj//z8AAP//////////fwAAAAD4/x8AAAAAAAAAAAAAAAAA/v//////fwAAAAD4//8/AAD//////////////wEAAAAAAID//////////38AAP7/BwAAAAAAAAAA+P//PwAA//////////////8BAAAAAACA//////////9/AAD+/wcAAAAAAAAAAPj//z8AAP//////////////AQAAAAAAgP//////////fwAA/v8HAAAAAAAAAAD4//8/AAD//////////////wEAAAAAAID//////////38AAP7/BwAAAAAAAAAA+P//PwAA//////////////8BAAAAAACA//////////9/AAD+/wcAAAAAAAAAAPj//z8AAP//////////////AQAAAAAAgP//////////fwAA/v8HAAAAAAAAAAD4//8/AAD//////////////wEAAAAAAID//////////38AAP7/BwAAAAAAAAAA+P//PwAA//////////////8BAAAAAACA//////////9/AAD+/wcAAAAAAAAAAPj//z8AAP//////////////AQAAAAAAgP//////////fwAA/v8HAAAAAAAAAAD4//8/AAD//////////////wEAAAAAAID//////////38AAP7/BwAAAAAAAAAA+P//PwAA//////////////8BAAAAAACA//////////9/AAD+/wcAAAAAAAAAAPj//z8AAP//////////////AQAAAAAAgP//////////fwAA/v8HAAAAAAAAAAD4//8/AAD//////////////wEAAAAAAID//////////38AAP7/BwAAAAAAAAAA+P//PwAA//////////////8BAAAAAACA//////////9/AAD+/wcAAAAAAAAAAPj//z8AAP//////////////AQAAAAAAgP//////////fwAA/v8HAAAAAAAAAAD4//8/AAD//////////////wEAAAAAAID//////////38AAP7/BwAAAAAAAAAA+P//PwAA//////////////8BAAAAAACA//////////9/AAD+/wcAAAAAAAAAAPj//z8AAP//////////////AQAAAAAAgP//////////fwAA/v8HAAAAAAAAAAD4//8/AAD//////////////wEAAAAAAID//////////38AAP7/BwAAAAAAAAAA+P//PwAA//////////////8BAPj///////////////9/AAAAAAAA4P////8BAPj//z8AAP//////////////AQD4////////////////fwAAAAAAAOD/////AQD4//8/AAD//////////////wEA+P///////////////38AAAAAAADg/////wEA+P//PwAA//////////////8BAPj///////////////9/AAAAAAAA4P////8BAPj//z8AAP//////////////AQD4////////////////fwAAAAAAAOD/////AQD4//8/AAD//////////////wEA+P///////////////38AAAAAAADg/////wEA+P//PwAA//////////////8BAPj///////////////9/AAAAAAAA4P////8BAPj//z8AAP//////////////AQD4////////////////fwAAAAAAAOD/////AQD4//8/AAD//////////////wEA+P///////////////38AAAAAAADg/////wEA+P//PwAA//////////////8BAPj///////////////9/AAAAAAAA4P////8BAPj//z8AAP//////////////AQD4////////////////fwAAAAAAAOD/////AQD4//8/AAD//////////////wEA+P///////////////38AAAAAAADg/////wEA+P//PwAA//////////////8BAPj///////////////9/AAAAAAAA4P////8BAPj//z8AAP//////////////AQD4////////////////fwAAAAAAAOD/////AQD4//8/AAD//////////////wEA+P///////////////38AAAAAAADg/////wEA+P//PwAA//////////////8BAPj///////////////9/AAAAAAAA4P////8BAPj//z8AAP//////////////AQD4////////////////fwAAAAAAAOD/////AQD4//8/AAD//////////////wEA+P///////////////38AAAAAAADg/////wEA+P//PwAA//////////////8BAPj//////////////////////wcA4P////8BAPj//z8AAP//////////////AQD4//////////////////////8HAOD/////AQD4//8/AAD//////////////wEA+P//////////////////////BwDg/////wEA+P//PwAA//////////////8BAPj//////////////////////wcA4P////8BAPj//z8AAP//////////////AQD4//////////////////////8HAOD/////AQD4//8/AAD//////////////wEA+P//////////////////////BwDg/////wEA+P//PwAA//////////////8BAPj//////////////////////wcA4P////8BAPj//z8AAP//////////////AQD4//////////////////////8HAOD/////AQD4//8/AAD//////////////wEA+P//////////////////////BwDg/////wEA+P//PwAA//////////////8BAPj//////////////////////wcA4P////8BAPj//z8AAP//////////////AQD4//////////////////////8HAOD/////AQD4//8/AAD//////////////wEA+P//////////////////////BwDg/////wEA+P//PwAA//////////////8BAPj//////////////////////wcA4P////8BAPj//z8AAP//////////////AQD4//////////////////////8HAOD/////AQD4//8/AAD//////////////wEA+P//////////////////////BwDg/////wEA+P//PwAA//////////////8BAPj//////////////////////wcA4P////8BAPj//z8AAP//////////////AQD4//////////////////////8HAOD/////AQD4//8/AAD//////////////wEA+P//////////////////////BwDg/////wEA+P//PwAA//////////////8BAPj//////////////////////wcA4P////8BAPj//z8AAP//AwAAAAAAAAAAAAD4////////////////////AQAAAOD/////AQD4//8/AAD//wMAAAAAAAAAAAAA+P///////////////////wEAAADg/////wEA+P//PwAA//8DAAAAAAAAAAAAAPj///////////////////8BAAAA4P////8BAPj//z8AAP//AwAAAAAAAAAAAAD4////////////////////AQAAAOD/////AQD4//8/AAD//wMAAAAAAAAAAAAA+P///////////////////wEAAADg/////wEA+P//PwAA//8DAAAAAAAAAAAAAPj///////////////////8BAAAA4P////8BAPj//z8AAP//AwAAAAAAAAAAAAD4////////////////////AQAAAOD/////AQD4//8/AAD//wMAAAAAAAAAAAAA+P///////////////////wEAAADg/////wEA+P//PwAA//8DAAAAAAAAAAAAAPj///////////////////8BAAAA4P////8BAPj//z8AAP//AwAAAAAAAAAAAAD4////////////////////AQAAAOD/////AQD4//8/AAD//wMAAAAAAAAAAAAA+P///////////////////wEAAADg/////wEA+P//PwAA//8DAAAAAAAAAAAAAPj///////////////////8BAAAA4P////8BAPj//z8AAP//AwAAAAAAAAAAAAD4////////////////////AQAAAOD/////AQD4//8/AAD//wMAAAAAAAAAAAAA+P///////////////////wEAAADg/////wEA+P//PwAA//8DAAAAAAAAAAAAAPj///////////////////8BAAAA4P////8BAPj//z8AAP//AwAAAAAAAAAAAAD4////////////////////AQAAAOD/////AQD4//8/AAD//wMAAAAAAAAAAAAA+P///////////////////wEAAADg/////wEA+P//PwAA//8DAAAAAAAAAAAAAPj///////////////////8BAAAA4P////8BAPj//z8AAP//AwDw////////AQD4////fwAAAAAAAAAAAAAAAAD4////////AQD4//8/AAD//wMA8P///////wEA+P///38AAAAAAAAAAAAAAAAA+P///////wEA+P//PwAA//8DAPD///////8BAPj///9/AAAAAAAAAAAAAAAAAPj///////8BAPj//z8AAP//AwDw////////AQD4////fwAAAAAAAAAAAAAAAAD4////////AQD4//8/AAD//wMA8P///////wEA+P///38AAAAAAAAAAAAAAAAA+P///////wEA+P//PwAA//8DAPD///////8BAPj///9/AAAAAAAAAAAAAAAAAPj///////8BAPj//z8AAP//AwDw////////AQD4////fwAAAAAAAAAAAAAAAAD4////////AQD4//8/AAD//wMA8P///////wEA+P///38AAAAAAAAAAAAAAAAA+P///////wEA+P//PwAA//8DAPD///////8BAPj///9/AAAAAAAAAAAAAAAAAPj///////8BAPj//z8AAP//AwDw////////AQD4////fwAAAAAAAAAAAAAAAAD4////////AQD4//8/AAD//wMA8P///////wEA+P///38AAAAAAAAAAAAAAAAA+P///////wEA+P//PwAA//8DAPD///////8BAPj///9/AAAAAAAAAAAAAAAAAPj///////8BAPj//z8AAP//AwDw////////AQD4////fwAAAAAAAAAAAAAAAAD4////////AQD4//8/AAD//wMA8P///////wEA+P///38AAAAAAAAAAAAAAAAA+P///////wEA+P//PwAA//8DAPD///////8BAPj///9/AAAAAAAAAAAAAAAAAPj///////8BAPj//z8AAP//AwDw////////AQD4////fwAAAAAAAAAAAAAAAAD4////////AQD4//8/AAD//wMA8P///////wEA+P///38AAAAAAAAAAAAAAAAA+P///////wEA+P//PwAA//8DAPD///////8BAPj///9/AAAAAAAAAAAAAAAAAPj///////8BAPj//z8AAAAAAADw////////AQAAAOD/fwAA/v//////////AQD4////////AQD4//8/AAAAAAAA8P///////wEAAADg/38AAP7//////////wEA+P///////wEA+P//PwAAAAAAAPD///////8BAAAA4P9/AAD+//////////8BAPj///////8BAPj//z8AAAAAAADw////////AQAAAOD/fwAA/v//////////AQD4////////AQD4//8/AAAAAAAA8P///////wEAAADg/38AAP7//////////wEA+P///////wEA+P//PwAAAAAAAPD///////8BAAAA4P9/AAD+//////////8BAPj///////8BAPj//z8AAAAAAADw////////AQAAAOD/fwAA/v//////////AQD4////////AQD4//8/AAAAAAAA8P///////wEAAADg/38AAP7//////////wEA+P///////wEA+P//PwAAAAAAAPD///////8BAAAA4P9/AAD+//////////8BAPj///////8BAPj//z8AAAAAAADw////////AQAAAOD/fwAA/v//////////AQD4////////AQD4//8/AAAAAAAA8P///////wEAAADg/38AAP7//////////wEA+P///////wEA+P//PwAAAAAAAPD///////8BAAAA4P9/AAD+//////////8BAPj///////8BAPj//z8AAAAAAADw////////AQAAAOD/fwAA/v//////////AQD4////////AQD4//8/AAAAAAAA8P///////wEAAADg/38AAP7//////////wEA+P///////wEA+P//PwAAAAAAAPD///////8BAAAA4P9/AAD+//////////8BAPj///////8BAPj//z8AAAAAAADw////////AQAAAOD/fwAA/v//////////AQD4////////AQD4//8/AAAAAAAA8P///////wEAAADg/38AAP7//////////wEA+P///////wEA+P//PwAAAAAAAPD///////8BAAAA4P9/AAD+//////////8BAPj///////8BAPj//z8AAAAAAADw////////AQAAAOD/fwAA/v//////////AQD4////////AQD4//8/AAD/////////////////BwAAAAAAAP7//////////wEA+P///////wEA+P//PwAA/////////////////wcAAAAAAAD+//////////8BAPj///////8BAPj//z8AAP////////////////8HAAAAAAAA/v//////////AQD4////////AQD4//8/AAD/////////////////BwAAAAAAAP7//////////wEA+P///////wEA+P//PwAA/////////////////wcAAAAAAAD+//////////8BAPj///////8BAPj//z8AAP////////////////8HAAAAAAAA/v//////////AQD4////////AQD4//8/AAD/////////////////BwAAAAAAAP7//////////wEA+P///////wEA+P//PwAA/////////////////wcAAAAAAAD+//////////8BAPj///////8BAPj//z8AAP////////////////8HAAAAAAAA/v//////////AQD4////////AQD4//8/AAD/////////////////BwAAAAAAAP7//////////wEA+P///////wEA+P//PwAA/////////////////wcAAAAAAAD+//////////8BAPj///////8BAPj//z8AAP////////////////8HAAAAAAAA/v//////////AQD4////////AQD4//8/AAD/////////////////BwAAAAAAAP7//////////wEA+P///////wEA+P//PwAA/////////////////wcAAAAAAAD+//////////8BAPj///////8BAPj//z8AAP////////////////8HAAAAAAAA/v//////////AQD4////////AQD4//8/AAD/////////////////BwAAAAAAAP7//////////wEA+P///////wEA+P//PwAA/////////////////wcAAAAAAAD+//////////8BAPj///////8BAPj//z8AAP////////////////8HAAAAAAAA/v//////////AQD4////////AQD4//8/AAD///////////////////////////////8fAAAAAAAA+P///////wEA+P//PwAA////////////////////////////////HwAAAAAAAPj///////8BAPj//z8AAP///////////////////////////////x8AAAAAAAD4////////AQD4//8/AAD///////////////////////////////8fAAAAAAAA+P///////wEA+P//PwAA////////////////////////////////HwAAAAAAAPj///////8BAPj//z8AAP///////////////////////////////x8AAAAAAAD4////////AQD4//8/AAD///////////////////////////////8fAAAAAAAA+P///////wEA+P//PwAA////////////////////////////////HwAAAAAAAPj///////8BAPj//z8AAP///////////////////////////////x8AAAAAAAD4////////AQD4//8/AAD///////////////////////////////8fAAAAAAAA+P///////wEA+P//PwAA////////////////////////////////HwAAAAAAAPj///////8BAPj//z8AAP///////////////////////////////x8AAAAAAAD4////////AQD4//8/AAD///////////////////////////////8fAAAAAAAA+P///////wEA+P//PwAA////////////////////////////////HwAAAAAAAPj///////8BAPj//z8AAP///////////////////////////////x8AAAAAAAD4////////AQD4//8/AAD///////////////////////////////8fAAAAAAAA+P///////wEA+P//PwAA////////////////////////////////HwAAAAAAAPj///////8BAPj//z8AAP///////////////////////////////x8AAAAAAAD4////////AQD4//8/AAD///////////////////////////////8fAAAAAAAA+P///////wEA+P//PwAA////////////////////////////////HwCA//////////////8BAPj//z8AAP///////////////////////////////x8AgP//////////////AQD4//8/AAD///////////////////////////////8fAID//////////////wEA+P//PwAA////////////////////////////////HwCA//////////////8BAPj//z8AAP///////////////////////////////x8AgP//////////////AQD4//8/AAD///////////////////////////////8fAID//////////////wEA+P//PwAA////////////////////////////////HwCA//////////////8BAPj//z8AAP///////////////////////////////x8AgP//////////////AQD4//8/AAD///////////////////////////////8fAID//////////////wEA+P//PwAA////////////////////////////////HwCA//////////////8BAPj//z8AAP///////////////////////////////x8AgP//////////////AQD4//8/AAD///////////////////////////////8fAID//////////////wEA+P//PwAA////////////////////////////////HwCA//////////////8BAPj//z8AAP///////////////////////////////x8AgP//////////////AQD4//8/AAD///////////////////////////////8fAID//////////////wEA+P//PwAA////////////////////////////////HwCA//////////////8BAPj//z8AAP///////////////////////////////x8AgP//////////////AQD4//8/AAD///////////////////////////////8fAID//////////////wEA+P//PwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPj//z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4//8/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+P//PwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPj//z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4//8/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+P//PwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPj//z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4//8/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+P//PwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPj//z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4//8/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+P//PwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPj//z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4//8/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+P//PwAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAPj//z8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD4//8/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA+P///////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////w==',
    map: [
      "E.................E",
      ".####.######.#####.",
      ".####B.#......###..",
      ".#####...####.#....",
      ".#####.######.B.##.",
      ".#####.########.##.",
      ".#B....#######..##B",
      ".#.###.##P.....###.",
      "...###..#.####.###.",
      ".######...####.###.",
      ".###########...###.",
      ".###########.#####.",
      "..................."
    ] },    // 2 enemy, 4 boost 
  { name: 'The Hunter', enemySpeed: 3.5, img: 'level2.png',
    w: 737, h: 549, ox: 27.4, oy: 30.6, cw: 35.92, ch: 36.78,   // ukuran canvas + grid BFS enemy (px)
    ms: 2, mw: 368, mh: 274,   // mask tabrakan player per-piksel (1 bit/sel 2px, base64)
    mask: '+P8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/P/z/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/z/8/wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP9//P8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD/f/z/AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/3/+//////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////8/AAAAAAAA8P//AQAAAAAAgP//H4D//wcAAAAAAAAAAAAA/v9/AAAAAAAA/P//PwAAAAAAAPD//wAAAAAAAAD//wGA//8HAAAAAAAAAAAAAP7/PwAAAAAAAPz//z8AAAAAAADw//8AAAAAAAAAAAAAgP//BwAAAAAAAAAAAAD+/z8AAAAAAAD8//8/AAAAAAAA8P//AAAAAAAAAAAAAID//wcAAAAAAAAAAAAA/v8/AAAAAAAA/P//PwAAAAAAAPD//wAAAAAAAAAAAACA//8HAAAAAAAAAAAAAP7/PwAAAAAAAPz//z8AAAAAAADw//8AAAAAAAAAAAAAgP//BwAAAAAAAAAAAAD+/z8AAAAAAAD8//8/AAAAAAAA8P//AAAAAAAAAAAAAID//wcAAAAAAAAAAAAA/v8/AAAAAAAA/P//PwAAAAAAAPD//wAAAAAAAAAAAACA//8HAAAAAAAAAAAAAP7/PwAAAAAAAPz//z8AAAAAAADw//8AAAAAAAAAAAAAgP//BwAAAAAAAAAAAAD+/z8AAAAAAAD8//8/AAAAAAAA8P//AAAAAAAAAAAAAID//wcAAAAAAAAAAAAA/v8/AAAAAAAA/P//PwAAAAAAAPD//wAAAAAAAAAAAACA//8HAAAAAAAAAAAAAP7/PwAAAAAAAPz//z8AAAAAAADw//8AAAAAAAAAAAAAgP//BwAAAAAAAAAAAAD+/z8AAAAAAAD8//8/AAAAAAAA8P//AAAAAAAAAAAAAID//wcAAAAAAAAAAAAA/v8/AAAAAAAA/P//PwAAAAAAAPD//wAAAAAAAAAAAACA//8HAAAAAAAAAAAAAP7/PwAAAAAAAPz//z8AAAAAAADw//8AAAAAAAAAAAAAgP//BwAAAAAAAAAAAAD+/z8AAAAAAAD8//8/AAAAAAAA8P//AAAAAAAAAAAAAID//wcAAAAAAAAAAAAA/v8/AAAAAAAA/P//PwAA/v8HAPD//wAA/v8DAPD/PwCA//8HAPD/HwCA//8BAP7/PwCA//8AAPz//z8AAP//DwDw//8AAP//BwD4/38AgP//BwD4/z8AwP//AwD+/z8AwP//AQD8//8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA/P//PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAPz//z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD8//8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA/P//PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAPz//z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD8//8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA/P//PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAPz//z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD8//8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA/P//PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAPz//z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD8//8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA/P//PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAPz//z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD8//8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA/P//PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAPz//z8AAP//DwDw//8AAP//BwD4/38AgP//AwD4/z8AwP//AwD+/z8AwP//AQD8//8/AAD+/wcA8P//AAD+/wMA4P8/AAD//wEA8P8fAID//wEA/v8/AID//wAA/P//PwAAAAAAAPD//wAA+P8AAMD/BwAAAAAAAAAAAAAAAAAAAP7/PwAA/j8AAPz//z8AAAAAAADw//8AAPj/AACA/wcAAAAAAAAAAAAAAAAAAAD+/z8AAP4/AAD8//8/AAAAAAAA8P//AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v8/AAAAAAAA/P//PwAAAAAAAPD//wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP7/PwAAAAAAAPz//38AAAAAAADw//8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+/z8AAAAAAAD8////AAAAAAAA8P//AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v8/AAAAAAAA/P///wAAAAAAAPD//wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP7/PwAAAAAAAPz///8AAAAAAADw//8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+/z8AAAAAAAD8////AAAAAAAA8P//AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v8/AAAAAAAA/P///wAAAAAAAPD//wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP7/PwAAAAAAAPz///8AAAAAAADw//8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+/z8AAAAAAAD8////AAAAAAAA8P//AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v8/AAAAAAAA/P///wAAAAAAAPD//wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP7/PwAAAAAAAPz///8AAAAAAADw//8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+/z8AAAAAAAD8////AAAAAAAA8P//AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v8/AAAAAAAA/P///wAAAAAAAPD//wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP7/PwAAAAAAAPz//38AAPz/AwDw//8AAP7/AwDg/x8AAP//AQDw/x8AAP//AAD+/z8AgP//AAD8//8/AAD//wcA8P//AAD//wcA8P9/AID//wMA+P8/AID//wEA/v8/AMD//wEA/P//PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAP7//z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD+//8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA////PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAP///z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD///8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA////PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAP///z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD///8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA////PwAA//8PAPD//wCA//8PAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAP///z8AAP//DwDw//8AgP//DwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD///8/AAD//w8A8P//AID//w8A+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA////PwAA//8PAPD//wCA//8PAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAP///z8AAP//DwDw//8AgP//DwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD///8/AAD//w8A8P//AID//w8A+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA////PwAA//8PAPD//wCA//8PAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAP///z8AAP//DwDw//8AgP//DwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD///8/AAD//w8A8P//AID//w8A+P9/AID//wMA+P8/AMD//wMA/P8fAMD//wEA////PwAA/v8HAOD/fwCA//8PAPD/PwAA//8BAPD/HwDA//8DAPj/DwCA//8AAP///z8AAAAAAAAAAAAAgP//DwAAAAAAAAAAAAAAAAAAwP//AwAAAAAAAAAAAAD8//8/AAAAAAAAAAAAAID//w8AAAAAAAAAAAAAAAAAAMD//wMAAAAAAAAAAAAA/P//PwAAAAAAAAAAAACA//8PAAAAAAAAAAAAAAAAAADA//8DAAAAAAAAAAAAAPz//z8AAAAAAAAAAAAAgP//DwAAAAAAAAAAAAAAAAAAwP//AwAAAAAAAAAAAAD8//8/AAAAAAAAAAAAAID//w8AAAAAAAAAAAAAAAAAAMD//wMAAAAAAAAAAAAA/P//PwAAAAAAAAAAAACA//8PAAAAAAAAAAAAAAAAAADA//8DAAAAAAAAAAAAAPz//z8AAAAAAAAAAAAAgP//DwAAAAAAAAAAAAAAAAAAwP//AwAAAAAAAAAAAAD8//8/AAAAAAAAAAAAAID//w8AAAAAAAAAAAAAAAAAAMD//wMAAAAAAAAAAAAA/P//PwAAAAAAAAAAAACA//8PAAAAAAAAAAAAAAAAAADA//8DAAAAAAAAAAAAAPz//z8AAAAAAAAAAAAAgP//DwAAAAAAAAAAAAAAAAAAwP//AwAAAAAAAAAAAAD8//8/AAAAAAAAAAAAAID//w8AAAAAAAAAAAAAAAAAAMD//wMAAAAAAAAAAAAA/P//PwAAAAAAAAAAAACA//8PAAAAAAAAAAAAAAAAAADA//8DAAAAAAAAAAAAAPz//z8AAAAAAAAAAAAAgP//DwAAAAAAAAAAAAAAAAAAwP//AwAAAAAAAAAAAAD8//8/AAAAAAAAAAAAAID//w8AAAAAAAAAAAAAAAAAAMD//wMAAAAAAAAAAAAA/P//PwAAAAAAAAAAAACA//8PAAAAAAAAAAAAAAAAAADA//8DAAAAAAAAAAAAAPz//z8AAAAAAAAAAAAAgP//BwAAAAAAAAAAAAAAAAAAwP//AwAAAAAAAAAAAAD8//8/AAD8/wMAwP8fAID//wcA4P8fAAD+/wEA8P8PAMD//wMA8P8HAID//wAA/P//PwAA/v8HAOD/fwCA//8HAPD/fwCA//8DAPj/PwDA//8DAPz/HwDA//8BAPz//z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD8/z8A4P//AwD///8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA////PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAP///z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD///8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA////PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAP///z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD///8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA////PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAP///z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD///8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA////PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAP///z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD///8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AOD//wMA/v8/AOD//wMA////PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDg//8DAP7/PwDg//8DAP///z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8A4P//AwD+/z8A4P//AwD///8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AOD//wMA/v8/AOD//wMA////PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDg//8DAP7/PwDg//8DAP///z8AAP7/BwDw//8AAP//BwDw/z8AAP//AwD4/x8A4P//AwD+/z8AwP//AQD///8/AAD8/wMA8P//AAD8/wEAwP8PAAD8/wAA4P8PAOD//wMA/v8/AAD/fwAA////PwAAAAAAAPD//wAAAAAAAAAAAAAAAAAAAAAAAADg//8DAP7/PwAAAAAAAP///z8AAAAAAADw//8AAAAAAAAAAAAAAAAAAAAAAAAA4P//AwD+/z8AAAAAAAD///8/AAAAAAAA8P//AAAAAAAAAAAAAAAAAAAAAAAAAOD//wMA/v8/AAAAAAAA////PwAAAAAAAPD//wAAAAAAAAAAAAAAAAAAAAAAAADg//8DAP7/PwAAAAAAAP///z8AAAAAAADw//8AAAAAAAAAAAAAAAAAAAAAAAAA4P//AwD+/z8AAAAAAAD///8/AAAAAAAA8P//AAAAAAAAAAAAAAAAAAAAAAAAAOD//wMA/v8/AAAAAAAA////PwAAAAAAAPD//wAAAAAAAAAAAAAAAAAAAAAAAADg//8DAP7/PwAAAAAAAP///z8AAAAAAADw//8AAAAAAAAAAAAAAAAAAAAAAAAA4P//AwD+/z8AAAAAAAD///8/AAAAAAAA8P//AAAAAAAAAAAAAAAAAAAAAAAAAOD//wMA/v8/AAAAAAAA////PwAAAAAAAPD//wAAAAAAAAAAAAAAAAAAAAAAAADg//8DAP7/PwAAAAAAAP///z8AAAAAAADw//8AAAAAAAAAAAAAAAAAAAAAAAAA4P//AwD+/z8AAAAAAAD///8/AAAAAAAA8P//AAAAAAAAAAAAAAAAAAAAAAAAAOD//wMA/v8/AAAAAAAA////PwAAAAAAAPD//wAAAAAAAAAAAAAAAAAAAAAAAADg//8DAP7/PwAAAAAAAP///z8AAAAAAADw//8AAAAAAAAAAAAAAAAAAAAAAAAAwP//AwD+/z8AAAAAAAD///8/AAAAAAAA8P//AAAAAAAAAAAAAAAAAAAAAAAAAMD//wMA/v8/AAAAAAAA////PwAAAAAAAPD//wAAAAAAAAAAAAAAAAAAAAAAAADA//8DAP7/PwAAAAAAAP///z8AAP7/BwDw//8AAP//AwDw/z8AgP//AwD4/z8AwP//AwD+/z8AwP//AQD///8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wEA////PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAP///z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD///8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA////PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAP///z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD///8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA////PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAP///z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD///8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA/P//PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAPz//z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD8//8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA/P//PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAPz//z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD8//8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA/P//PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAPz//z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD8//8/AAD//w8A8P9/AID//wcA8P9/AID//wMA+P8/AMD//wMA/P8fAMD//wEA/P//PwAA/P8DAOD/PwCA//8HAOD/HwAA//8BAPD/HwDA//8DAPj/DwCA//8AAPz//z8AAAAAAAAAAAAAgP//BwAAAAAAAAAAAAAAAAAAwP//AwAAAAAAAAAAAAD8//8/AAAAAAAAAAAAAID//wcAAAAAAAAAAAAAAAAAAMD//wMAAAAAAAAAAAAA/P//PwAAAAAAAAAAAACA//8HAAAAAAAAAAAAAAAAAADA//8DAAAAAAAAAAAAAPz//z8AAAAAAAAAAAAAgP//BwAAAAAAAAAAAAAAAAAAwP//AwAAAAAAAAAAAAD8//8/AAAAAAAAAAAAAID//wcAAAAAAAAAAAAAAAAAAMD//wMAAAAAAAAAAAAA/P//PwAAAAAAAAAAAACA//8HAAAAAAAAAAAAAAAAAADA//8DAAAAAAAAAAAAAPz//z8AAAAAAAAAAAAAgP//BwAAAAAAAAAAAAAAAAAAwP//AwAAAAAAAAAAAAD8//8/AAAAAAAAAAAAAID//wcAAAAAAAAAAAAAAAAAAMD//wMAAAAAAAAAAAAA/P//PwAAAAAAAAAAAACA//8HAAAAAAAAAAAAAAAAAADA//8DAAAAAAAAAAAAAPz//z8AAAAAAAAAAAAAgP//BwAAAAAAAAAAAAAAAAAAwP//AwAAAAAAAAAAAAD8//8/AAAAAAAAAAAAAID//wcAAAAAAAAAAAAAAAAAAMD//wMAAAAAAAAAAAAA/P//PwAAAAAAAAAAAACA//8HAAAAAAAAAAAAAAAAAADA//8DAAAAAAAAAAAAAPz//z8AAAAAAAAAAAAAgP//BwAAAAAAAAAAAAAAAAAAwP//AwAAAAAAAAAAAAD8//8/AAAAAAAAAAAAAID//wcAAAAAAAAAAAAAAAAAAMD//wMAAAAAAAAAAAAA/P//PwAAAAAAAAAAAACA//8HAAAAAAAAAAAAAAAAAADA//8DAAAAAAAAAAAAAPz//z8AAAAAAAAAAAAAgP//BwAAAAAAAAAAAAAAAAAAwP//AwAAAAAAAAAAAAD8//8/AAD+/wcA4P9/AID//wcA8P8/AAD//wMA8P8fAMD//wMA+P8PAID//wAA/P//PwAA//8PAPD//wCA//8HAPj/fwCA//8DAPj/PwDA//8DAPz/HwDA//8BAPz//z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD8//8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA/P//PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAPz//z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD8//8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA/P//PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAPz//z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD8//8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA/P//PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAPz//z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD8//8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA/P//PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAPz//z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD8//8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA/P//PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAPz//z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD8//8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA/P//PwAA//8PAPD//wCA//8HAPj/fwCA//8DAPj/PwDA//8DAP7/PwDA//8BAPz//z8AAP//DwDw//8AAP7/AwDw/z8AAP//AQDw/x8AgP//AQD+/z8AgP//AAD8//8/AAD//w8A8P//AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v8/AAAAAAAA/P//PwAA//8PAPD//wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP7/PwAAAAAAAPz//z8AAP//DwDw//8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+/z8AAAAAAAD8//8/AAD//w8A8P//AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v8/AAAAAAAA/P//PwAA//8PAPD//wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP7/PwAAAAAAAPz//z8AAP//DwDw//8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+/z8AAAAAAAD8//8/AAD//w8A8P//AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v8/AAAAAAAA/P//PwAA//8PAPD//wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP7/PwAAAAAAAPz//z8AAP//DwDw//8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+/z8AAAAAAAD8//8/AAD//w8A8P//AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v8/AAAAAAAA/P//PwAA//8PAPD//wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP7/PwAAAAAAAPz//z8AAP//DwDw//8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+/z8AAAAAAAD8//8/AAD//w8A8P//AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v8/AAAAAAAA/P//PwAA//8PAPD//wAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAP7/PwAAAAAAAPz//z8AAP//DwDw//8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAD+/z8AAAAAAAD8//8/AAD//w8A8P//AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA/v8/AAAAAAAA/P//PwAA//8PAPD//wAA/v8BAOD/HwAA/v8BAPD/HwAA//8AAP7/PwCA//8AAPz//z8AAP//DwDw//8AAP//BwD4/z8AgP//AwD4/z8AgP//AQD+/z8AwP//AQD8//8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA/P//PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAPz//z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD8//8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA/P//PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAPz//z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD8//8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA/P//PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAPz//z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD8//8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA/P//PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAPz//z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD8//8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA/P//PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAPz//z8AAP//DwDw//8AgP//BwD4/38AgP//BwD8/z8AwP//AwD+/z8A4P//AwD8//8/AAD//w8A8P//AID//wcA+P9/AID//wcA/P8/AMD//wMA/v8/AOD//wMA/P//PwAA//8PAPD//wCA//8HAPj/fwCA//8HAPz/PwDA//8DAP7/PwDg//8DAPz//z8AAP//DwDw//8AAP//BwD4/38AgP//BwD4/z8AwP//AwD8/z8AwP//AQD8//8/AAAAAAAA8P//AAAAAAAAAAAAAID//wcAAAAAAAAAAAAA/P8/AAAAAAAA/P//PwAAAAAAAPD//wAAAAAAAAAAAACA//8HAAAAAAAAAAAAAPz/PwAAAAAAAPz//z8AAAAAAADw//8AAAAAAAAAAAAAgP//BwAAAAAAAAAAAAD8/z8AAAAAAAD8//8/AAAAAAAA8P//AAAAAAAAAAAAAID//wcAAAAAAAAAAAAA/P8/AAAAAAAA/P//PwAAAAAAAPD//wAAAAAAAAAAAACA//8HAAAAAAAAAAAAAPz/PwAAAAAAAPz//z8AAAAAAADw//8AAAAAAAAAAAAAgP//BwAAAAAAAAAAAAD8/z8AAAAAAAD8//8/AAAAAAAA8P//AAAAAAAAAAAAAID//wcAAAAAAAAAAAAA/P8/AAAAAAAA/P//PwAAAAAAAPD//wAAAAAAAAAAAACA//8HAAAAAAAAAAAAAPz/PwAAAAAAAPz//z8AAAAAAADw//8AAAAAAAAAAAAAgP//BwAAAAAAAAAAAAD8/z8AAAAAAAD8//8/AAAAAAAA8P//AAAAAAAAAAAAAID//wcAAAAAAAAAAAAA/P8/AAAAAAAA/P//PwAAAAAAAPD//wAAAAAAAAAAAACA//8HAAAAAAAAAAAAAPz/PwAAAAAAAPz//z8AAAAAAADw//8AAAAAAAAAAAAAgP//BwAAAAAAAAAAAAD8/z8AAAAAAAD8//8/AAAAAAAA8P//AAAAAAAAAAAAAID//wcAAAAAAAAAAAAA/P8/AAAAAAAA/P//PwAAAAAAAPD//wAAAAAAAAAAAACA//8HAAAAAAAAAAAAAPz/PwAAAAAAAPz//z8AAAAAAADw//8AAAAAAAAAAAAAgP//BwAAAAAAAAAAAAD8/z8AAAAAAAD8/////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////////w==',
    map: [
      "E..#....B#.....#..E",
      ".#.#.#.#.#.#.#.#.#.",
      "...#.........B.#...",
      ".#.#B#.#.#.#.#.#.#.",
      ".....#.......#.....",
      ".#.#.#.#.#.#.#.#.#.",
      "...#.....P...#.#B..",
      ".#.#.#.#.#.#.#.#.#.",
      ".....#.......#.....",
      ".#.#.#.#.#.#.#.#.#.",
      ".#.#.B......B..#...",
      ".#.#.#.#.#.#.#.#.#.",
      "E..#.....#.....#..E"
    ] }     // 4 enemy, 6 boost
];
// Grid tabrakan 19x13 diturunkan dari art Tembok (assets/level1.png, level2.png). Lantai: assets/floor.jpg (dipakai semua level)
let level = 0, LV = LEVELS[0], MAP = LV.map;
let W = 19, H = 13, CW = 32, CH = 32, RAT = 1, OX = 0, OY = 0;   // CW/CH = ukuran sel (px), RAT = CH/CW
const DIRS = [[1,0],[-1,0],[0,1],[0,-1]];
const isWall = (x, y) => x < 0 || y < 0 || x >= W || y >= H || MAP[y][x] === '#';

/* ============================================================
   SETUP
   ============================================================ */
const $ = id => document.getElementById(id);
const cv = $('c'), ctx = cv.getContext('2d');
let G = null, debug = false, started = false;
const pick = () => CFG.STEP_OPTIONS[Math.random() * CFG.STEP_OPTIONS.length | 0];

/* ============================================================
   SETTINGS SUARA (audio.js nanti tinggal baca SET.musicVolume / SET.sfxVolume, 0-100)
   ============================================================ */
const SKEY = 'hydeNSeekData', SET = { musicVolume: 70, sfxVolume: 70 };
try { Object.assign(SET, JSON.parse(localStorage.getItem(SKEY) || '{}').settings || {}); } catch (e) {}
function saveSettings() {
  try { const d = JSON.parse(localStorage.getItem(SKEY) || '{}'); d.settings = SET; localStorage.setItem(SKEY, JSON.stringify(d)); } catch (e) {}
}
/* ---------- PROGRES (untuk tombol Continue): checkpoint = awal level, disimpan di localStorage ---------- */
function loadProgress() {
  try {
    const p = JSON.parse(localStorage.getItem(SKEY) || '{}').progress;
    if (p && Number.isInteger(p.level) && p.level >= 0 && p.level < LEVELS.length)
      return { level: p.level, score: +p.score || 0, lives: Math.max(1, +p.lives || CFG.LIVES), defeated: +p.defeated || 0 };
  } catch (e) {}
  return null;
}
function saveProgress(p) {   // p = null -> hapus progres
  try {
    const d = JSON.parse(localStorage.getItem(SKEY) || '{}');
    if (p) d.progress = p; else delete d.progress;
    localStorage.setItem(SKEY, JSON.stringify(d));
  } catch (e) {}
}
for (const [id, key] of [['sMusic', 'musicVolume'], ['sSfx', 'sfxVolume']]) {
  const el = $(id), paint = () => el.style.setProperty('--v', el.value + '%');
  el.value = SET[key]; paint();
  el.oninput = () => { SET[key] = +el.value; paint(); saveSettings(); AUDIO.setVolumes(SET.musicVolume, SET.sfxVolume); };
  if (key === 'sfxVolume') el.onchange = () => AUDIO.sfx('boost');   // contoh bunyi setelah slider dilepas
}
AUDIO.setVolumes(SET.musicVolume, SET.sfxVolume);
document.addEventListener('click', e => { if (e.target.closest('button')) AUDIO.sfx('click'); });   // semua tombol bunyi klik
const openSettings = () => { $('settings').hidden = false; };
$('settingsBtn').onclick = openSettings;
$('sBack').onclick = () => { $('settings').hidden = true; };
addEventListener('keydown', e => {   // ESC menutup settings (didaftarkan sebelum handler game)
  if (e.code === 'Escape' && !$('settings').hidden) { $('settings').hidden = true; e.stopImmediatePropagation(); }
});

/* ============================================================
   SPRITE LOADER - taruh gambar di folder assets/ dengan nama:
   player_up.png, player_down.png, player_left.png, player_right.png
   hunter_up.png, hunter_down.png, hunter_left.png, hunter_right.png  (player saat mode hunter)
   enemy_up.png,  enemy_down.png,  enemy_left.png,  enemy_right.png
   Kalau gambar belum ada, otomatis balik ke kotak placeholder.
   ============================================================ */
const SPRITE = { PATH: 'assets/', SIZE: 0.9, PIXEL_ART: true };  // SIZE = ukuran gambar dalam tile
const IMG = {};
for (const who of ['player', 'hunter', 'enemy']) for (const d of ['up', 'down', 'left', 'right']) {
  const im = new Image();
  im.src = SPRITE.PATH + who + '_' + d + '.png';
  IMG[who + '_' + d] = im;
}
const ready = im => im && im.complete && im.naturalWidth > 0;

/* ============================================================
   ANIMASI KARAKTER - dari GIF yang diubah jadi strip PNG: assets/anim/<karakter>_<arah>.png
   karakter: player (mode hide), hunter (player mode hunter), enemy
   arah: up (punggung), down (depan), side (samping, menghadap kanan; kiri = dicerminkan)
   Strip = frame berjajar ke kanan, tiap frame lebar = tinggi * ASPECT -> jumlah frame terdeteksi otomatis.
   Ganti animasi: timpa PNG-nya saja. Kalau PNG tidak ada, otomatis pakai gambar diam lama.
   ============================================================ */
const ANIM = { FPS: 10, H: 1.2, ASPECT: 0.8 };   // FPS = frame/detik, H = tinggi karakter (satuan tile), ASPECT = lebar/tinggi frame
const AIMG = {};
for (const who of ['player', 'hunter', 'enemy']) for (const v of ['up', 'down', 'side']) {
  const im = new Image(); im.src = SPRITE.PATH + 'anim/' + who + '_' + v + '.png'; AIMG[who + '_' + v] = im;
}
function drawAnim(x, y, who, dir, t, color, glow) {   // t = penghitung frame milik karakter; false kalau strip belum siap
  const side = dir === 'left' || dir === 'right', im = AIMG[who + '_' + (side ? 'side' : dir)];
  if (!ready(im)) return false;
  const fh = im.naturalHeight, fw = Math.round(fh * ANIM.ASPECT), n = Math.max(1, Math.round(im.naturalWidth / fw));
  const f = Math.floor(t) % n, h = ANIM.H * CH, w = h * ANIM.ASPECT;
  ctx.save();
  ctx.shadowColor = color; ctx.shadowBlur = glow || 0;
  ctx.translate(OX + x * CW, OY + y * CH);
  if (dir === 'left') ctx.scale(-1, 1);
  ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(im, f * fw, 0, fw, fh, -w / 2, -h / 2, w, h);
  ctx.restore();
  return true;
}
const ART = LEVELS.map(l => { const im = new Image(); im.src = SPRITE.PATH + l.img; return im; });
const FLOOR = new Image(); FLOOR.src = SPRITE.PATH + 'floor.jpg';
const COIN = new Image(); COIN.src = SPRITE.PATH + 'coin.png';   // powerup Speed Boost
const pd = (a, b) => Math.hypot((a.x - b.x) * CW, (a.y - b.y) * CH) / CH;   // jarak (satuan tinggi sel), isotropik di layar

// reset(level, carry): carry = {score, lives, defeated} dibawa antar level
function reset(i = 0, carry = null) {
  level = i; LV = LEVELS[i]; MAP = LV.map; W = MAP[0].length; H = MAP.length;
  if (!LV.bits) LV.bits = Uint8Array.from(atob(LV.mask), ch => ch.charCodeAt(0));
  OX = LV.ox; OY = LV.oy; CW = LV.cw; CH = LV.ch; RAT = CH / CW;
  cv.width = LV.w; cv.height = LV.h; document.documentElement.style.setProperty('--ar', LV.w / LV.h);
  const c = carry || { score: 0, lives: CFG.LIVES, defeated: 0 };
  G = { mode: 'hide', paused: false, over: false, won: false, score: c.score, lives: c.lives,
        start: { ...c },
        steps: 0, req: pick(), hintShown: false, hint: 0, hunterT: 0,
        flash: 0, shake: 0, invuln: 0, boostT: 0, defeated: c.defeated, tickN: 0,
        player: null, last: [0, 0], enemies: [], boosts: [] };
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const ch = MAP[y][x];
    if (ch === 'P') { G.player = { x: x + .5, y: y + .5, dir: 'down' }; G.last = [x, y]; }
    if (ch === 'E') G.enemies.push({ x: x + .5, y: y + .5, tx: x + .5, ty: y + .5, px: -1, py: -1, boostT: 0, dir: 'down' });
    if (ch === 'B') G.boosts.push({ x, y });
  }
  if (started) saveProgress({ level: i, score: c.score, lives: c.lives, defeated: c.defeated });   // checkpoint awal level
  $('ov').style.display = 'none';
}

/* ============================================================
   INPUT (keyboard + virtual joystick)
   ============================================================ */
const K = new Set(), joy = { x: 0, y: 0 };
addEventListener('keydown', e => {
  if (!started) return;
  if (e.code === 'Escape') return togglePause();
  if (e.code === 'F3' || e.code === 'Backquote') { debug = !debug; e.preventDefault(); return; }
  if (e.code === 'KeyR' && (G.over || G.won)) return $('ob').click();
  if (e.code.startsWith('Arrow')) e.preventDefault();
  K.add(e.code);
});
addEventListener('keyup', e => K.delete(e.code));
addEventListener('blur', () => K.clear());

const base = $('joy'), knob = $('knob'); let jid = null;
function jmove(e) {
  const r = base.getBoundingClientRect(), R = r.width / 2;
  let dx = e.clientX - (r.left + R), dy = e.clientY - (r.top + R);
  const l = Math.hypot(dx, dy);
  if (l > R) { dx = dx / l * R; dy = dy / l * R; }
  joy.x = dx / R; joy.y = dy / R;
  knob.style.transform = `translate(${dx}px,${dy}px)`;
}
base.onpointerdown = e => { jid = e.pointerId; base.setPointerCapture(jid); jmove(e); };
base.onpointermove = e => { if (e.pointerId === jid) jmove(e); };
base.onpointerup = base.onpointercancel = e => {
  if (e.pointerId !== jid) return;
  jid = null; joy.x = joy.y = 0; knob.style.transform = '';
};
$('pbtn').onclick = () => togglePause();

function inputVec() {
  let ax = (K.has('ArrowRight') || K.has('KeyD') ? 1 : 0) - (K.has('ArrowLeft') || K.has('KeyA') ? 1 : 0);
  let ay = (K.has('ArrowDown') || K.has('KeyS') ? 1 : 0) - (K.has('ArrowUp') || K.has('KeyW') ? 1 : 0);
  if (Math.hypot(joy.x, joy.y) > 0.2) { ax = joy.x; ay = joy.y; }
  const l = Math.hypot(ax, ay);
  if (l > 1) { ax /= l; ay /= l; }          // diagonal dinormalisasi
  return [ax, ay];
}

/* ============================================================
   PLAYER (player.js) - gerak + collision
   ============================================================ */
const HALF = 0.25;   // setengah ukuran hitbox player (satuan tinggi sel)
function wallPx(x, y) {   // tabrakan per-piksel dari art (mask tanpa kabel/pipa tipis), jadi pas dengan yang terlihat
  const mx = x / LV.ms | 0, my = y / LV.ms | 0;
  if (x < 0 || y < 0 || mx >= LV.mw || my >= LV.mh) return true;
  const i = my * LV.mw + mx;
  return (LV.bits[i >> 3] >> (i & 7)) & 1;
}
function blocked(x, y) {
  const px = OX + x * CW, py = OY + y * CH, h = HALF * CH;
  return wallPx(px - h, py - h) || wallPx(px + h, py - h) || wallPx(px - h, py + h) || wallPx(px + h, py + h)
      || wallPx(px, py - h) || wallPx(px, py + h) || wallPx(px - h, py) || wallPx(px + h, py);
}
function movePlayer(p, dx, dy) {
  // gerak per sumbu; kalau mentok, geser sedikit ke samping supaya meluncur di sudut
  const slide = (ax, d) => {
    const n = Math.abs(d) * 1.2;
    for (const sg of [1, -1]) {
      const nx = ax === 'x' ? p.x + d : p.x + sg * n, ny = ax === 'x' ? p.y + sg * n : p.y + d;
      if (!blocked(nx, ny)) { if (ax === 'x') p.y += sg * n; else p.x += sg * n; return; }
    }
  };
  if (dx) { if (!blocked(p.x + dx, p.y)) p.x += dx; else if (!dy) slide('x', dx); }
  if (dy) { if (!blocked(p.x, p.y + dy)) p.y += dy; else if (!dx) slide('y', dy); }
}

/* ============================================================
   TRANSFORMASI (inti mekanik: berbasis langkah, bukan timer)
   ============================================================ */
function countSteps() {
  const cx = G.player.x | 0, cy = G.player.y | 0;
  if (cx === G.last[0] && cy === G.last[1]) return;
  G.last = [cx, cy];
  AUDIO.sfx('step');
  if (G.mode !== 'hide') return;
  G.steps++;
  if (!G.hintShown && G.steps >= G.req / 2) { G.hintShown = true; G.hint = CFG.HINT_TIME; AUDIO.sfx('hint'); }
  if (G.steps >= G.req) toHunter();
}
function toHunter() {
  G.mode = 'hunter'; G.hunterT = CFG.HUNTER_TIME; G.flash = .5; G.hint = 0; G.tickN = 0;
  G.score += CFG.SCORE.phase;
  AUDIO.sfx('hunter');
}
function toHide() {
  G.mode = 'hide'; G.steps = 0; G.req = pick(); G.hintShown = false; G.flash = .3;
  AUDIO.sfx('hide');
}

/* ============================================================
   ENEMY AI (enemy.js) - BFS dari player; chase saat Hide, flee saat Hunter
   ============================================================ */
function bfs(sx, sy) {
  const d = Array.from({ length: H }, () => Array(W).fill(-1)), q = [[sx, sy]];
  d[sy][sx] = 0;
  for (let i = 0; i < q.length; i++) {
    const [x, y] = q[i];
    for (const [dx, dy] of DIRS) {
      const nx = x + dx, ny = y + dy;
      if (!isWall(nx, ny) && d[ny][nx] < 0) { d[ny][nx] = d[y][x] + 1; q.push([nx, ny]); }
    }
  }
  return d;
}
function think(e, d) {
  const cx = e.x | 0, cy = e.y | 0, flee = G.mode === 'hunter';
  let opts = DIRS.map(([dx, dy]) => [cx + dx, cy + dy]).filter(([x, y]) => !isWall(x, y));
  if (flee) { const f = opts.filter(([x, y]) => !(x === e.px && y === e.py)); if (f.length) opts = f; }
  let best;
  if (d[cy][cx] < 0) best = opts[Math.random() * opts.length | 0];   // target tak terjangkau: acak
  else {
    opts.sort((a, b) => (d[a[1]][a[0]] - d[b[1]][b[0]]) * (flee ? -1 : 1) + (Math.random() - .5) * .01);
    best = opts[0];
  }
  e.px = cx; e.py = cy; e.tx = best[0] + .5; e.ty = best[1] + .5;
}
function updateEnemies(dt) {
  const d = bfs(G.player.x | 0, G.player.y | 0);
  for (const e of G.enemies) {
    e.af = (e.af || 0) + dt * ANIM.FPS * (e.boostT > 0 ? 1.4 : 1);   // animasi jalan enemy
    let step =(e.boostT > 0 ? LV.enemySpeed + CFG.ENEMY_BOOST_BONUS : LV.enemySpeed) * dt, guard = 4;
    e.boostT -= dt;
    while (step > 0 && guard--) {
      const rx = e.tx - e.x, ry = e.ty - e.y, dist = Math.hypot(rx, ry);
      const c = Math.abs(rx) > Math.abs(ry) ? 1 / RAT : 1;   // biaya langkah per unit grid
      if (dist * c <= step) { e.x = e.tx; e.y = e.ty; step -= dist * c; think(e, d); }
      else {
        const m = step / c;
        e.x += rx / dist * m; e.y += ry / dist * m; step = 0;
        e.dir = Math.abs(rx) > Math.abs(ry) ? (rx > 0 ? 'right' : 'left') : (ry > 0 ? 'down' : 'up');
      }
    }
  }
}

/* ============================================================
   UPDATE (main.js)
   ============================================================ */
function update(dt) {
  if (G.paused || G.over || G.won) return;
  const p = G.player;
  const sp = G.boostT > 0 ? CFG.BOOST_SPEED : CFG.SPEED;
  G.boostT -= dt; G.invuln -= dt; G.flash -= dt; G.shake -= dt; G.hint -= dt;
  const [ax, ay] = inputVec();
  if (ax || ay) {
    p.dir = Math.abs(ax) > Math.abs(ay) ? (ax > 0 ? 'right' : 'left') : (ay > 0 ? 'down' : 'up');
    p.af = (p.af || 0) + dt * ANIM.FPS * (G.boostT > 0 ? 1.5 : 1);   // animasi lari hanya jalan saat bergerak
  }
  movePlayer(p, ax * sp * dt * RAT, ay * sp * dt);   // RAT: kecepatan layar sama di sumbu X dan Y
  countSteps();

  if (G.mode === 'hunter') {
    G.hunterT -= dt;
    if (G.hunterT <= 0) toHide();
    else if (G.hunterT <= 3 && Math.ceil(G.hunterT) !== G.tickN) { G.tickN = Math.ceil(G.hunterT); AUDIO.sfx('tick'); }   // bip tiap detik di 3 detik terakhir
  }

  // boost (player & enemy)
  G.boosts = G.boosts.filter(b => {
    const bx = b.x + .5, by = b.y + .5;
    if (pd(p, { x: bx, y: by }) < .6) { G.boostT = CFG.BOOST_TIME; G.score += CFG.SCORE.boost; AUDIO.sfx('boost'); return false; }
    for (const e of G.enemies) if (pd(e, { x: bx, y: by }) < .6) { e.boostT = CFG.BOOST_TIME; return false; }
    return true;
  });

  updateEnemies(dt);

  // kontak player-enemy
  for (const e of [...G.enemies]) {
    if (pd(p, e) >= CFG.HIT_R) continue;
    if (G.mode === 'hunter') {
      G.enemies.splice(G.enemies.indexOf(e), 1);
      G.defeated++; G.score += CFG.SCORE.kill; G.shake = .15;
      AUDIO.sfx('kill');
    } else if (G.invuln <= 0) {
      G.lives--; G.invuln = CFG.INVULN; G.shake = .25;
      if (G.lives > 0) AUDIO.sfx('hit');
      if (G.lives <= 0) { G.over = true; AUDIO.sfx('lose'); return end('lose', 'GAME OVER', 'Nyawa habis<br>Skor ' + G.score, 'Retry', () => reset(level, { ...G.start, lives: CFG.LIVES }), 'Main Menu', showMenu); }   // Retry = ulang LEVEL INI (skor awal level, nyawa penuh)
    }
  }
  if (!G.enemies.length) {
    G.score += CFG.SCORE.win; G.won = true; AUDIO.sfx('win');
    const carry = { score: G.score, lives: G.lives, defeated: G.defeated };   // skor & nyawa dibawa ke level berikutnya
    if (level < LEVELS.length - 1) {
      saveProgress({ level: level + 1, ...carry });   // keluar sekarang pun, Continue mulai dari level berikutnya
      end('win', 'LEVEL COMPLETE', 'Skor ' + G.score + '<br>Nyawa ' + G.lives, 'Next Level', () => reset(level + 1, carry));
    } else {
      saveProgress(null);   // tamat: tidak ada yang bisa di-continue
      end('win', 'GAME COMPLETE', 'Total skor ' + G.score + '<br>Enemy dikalahkan ' + G.defeated, 'Play Again', () => reset());
    }
  }
}

/* ============================================================
   UI: overlay + HUD (ui.js)
   ============================================================ */
function end(kind, title, sub, btn, action, btn2, action2) {   // kind: 'win' | 'lose' (panel dari Panel_UI)
  const ov = $('ov');
  ov.innerHTML = `<div class="panel ${kind}"><h2>${title}</h2><div class="pbody"><p>${sub}</p><button id="ob" class="imgbtn"><span>${btn}</span></button>${btn2 ? `<button id="ob2" class="imgbtn"><span>${btn2}</span></button>` : ''}</div></div>`;
  ov.style.display = 'flex'; $('ob').onclick = action; if (btn2) $('ob2').onclick = action2; $('ob').focus();
}
function togglePause() {
  if (G.over || G.won) return;
  G.paused = !G.paused;
  const ov = $('ov');
  if (G.paused) {
    ov.innerHTML = '<h1>PAUSE</h1><div class="pgrid"><button id="ob" class="imgbtn"><span>Resume</span></button><button id="ob2" class="imgbtn"><span>Restart</span></button><button id="ob3" class="imgbtn"><span>Settings</span></button><button id="ob4" class="imgbtn"><span>Main Menu</span></button></div>';
    ov.style.display = 'flex'; $('ob').onclick = togglePause; $('ob2').onclick = () => reset(level, G.start); $('ob3').onclick = openSettings; $('ob4').onclick = showMenu;
    $('ob').focus();
  } else ov.style.display = 'none';
}
function hud() {
  $('hLevel').textContent = level + 1;
  $('hScore').textContent = G.score;
  $('hLives').textContent = '\u2665'.repeat(Math.max(0, G.lives));
  $('hEnemy').textContent = G.enemies.length;
  const m = $('mode');
  m.textContent = G.mode === 'hunter' ? 'HUNTER ' + Math.max(0, G.hunterT).toFixed(1) + 's' : 'HIDE';
  m.className = G.mode === 'hunter' ? 'hunter' : '';
}

/* ============================================================
   RENDER - semua pakai kotak placeholder, ganti drawSprite() nanti
   ============================================================ */
function drawSprite(x, y, size, color, glow, img) {   // gambar kalau ada, kotak kalau belum
  ctx.shadowColor = color; ctx.shadowBlur = glow || 0;
  if (ready(img)) {
    const s = SPRITE.SIZE * CH, px = OX + x * CW, py = OY + y * CH;
    ctx.imageSmoothingEnabled = !SPRITE.PIXEL_ART;
    ctx.drawImage(img, px - s / 2, py - s / 2, s, s);
    ctx.imageSmoothingEnabled = true;
  } else {
    const sz = size * CH;
    ctx.fillStyle = color;
    ctx.fillRect(OX + x * CW - sz / 2, OY + y * CH - sz / 2, sz, sz);
  }
  ctx.shadowBlur = 0;
}
function render() {
  ctx.save();
  if (G.shake > 0) ctx.translate((Math.random() - .5) * 6, (Math.random() - .5) * 6);
  ctx.clearRect(-10, -10, cv.width + 20, cv.height + 20);
  if (ready(FLOOR)) {   // lantai sama untuk semua level (cover)
    const k = Math.max(cv.width / FLOOR.naturalWidth, cv.height / FLOOR.naturalHeight), sw = cv.width / k, sh = cv.height / k;
    ctx.drawImage(FLOOR, (FLOOR.naturalWidth - sw) / 2, (FLOOR.naturalHeight - sh) / 2, sw, sh, 0, 0, cv.width, cv.height);
  } else { ctx.fillStyle = '#0d0b1a'; ctx.fillRect(0, 0, cv.width, cv.height); }
  if (ready(ART[level])) ctx.drawImage(ART[level], 0, 0, cv.width, cv.height);   // dinding + frame
  else for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (MAP[y][x] === '#') {
    ctx.fillStyle = '#1a1c52'; ctx.fillRect(OX + x * CW, OY + y * CH, CW, CH);
  }
  for (const b of G.boosts) {   // powerup Speed Boost = coin (kotak kuning kalau coin.png belum ada)
    if (ready(COIN)) {
      const px = OX + (b.x + .5) * CW, py = OY + (b.y + .5) * CH, sz = CH * .8 * (1 + .06 * Math.sin(performance.now() / 180 + b.x));
      ctx.shadowColor = '#ffe14d'; ctx.shadowBlur = 12;
      ctx.drawImage(COIN, px - sz / 2, py - sz / 2, sz, sz);
      ctx.shadowBlur = 0;
    } else drawSprite(b.x + .5, b.y + .5, .4, '#ffe14d', 14);
  }
  const hunt = G.mode === 'hunter';
  for (const e of G.enemies) {
    const scared = hunt && !(G.hunterT < 3 && (G.hunterT * 6 | 0) % 2);
    const col = scared ? '#5aa2ff' : '#ff4d5e', gl = e.boostT > 0 ? 16 : 6;
    if (!drawAnim(e.x, e.y, 'enemy', e.dir, e.af || 0, col, gl + 4)) drawSprite(e.x, e.y, .7, col, gl, IMG['enemy_' + e.dir]);
  }
  const p = G.player;
  if (!(G.invuln > 0 && (G.invuln * 10 | 0) % 2)) {
    const col = hunt ? '#ff3df0' : '#22e6ff', gl = hunt ? 22 : G.boostT > 0 ? 18 : 8;
    if (!drawAnim(p.x, p.y, hunt ? 'hunter' : 'player', p.dir, p.af || 0, col, gl)) drawSprite(p.x, p.y, .6, col, gl, IMG[(hunt && ready(IMG['hunter_' + p.dir]) ? 'hunter_' : 'player_') + p.dir]);
  }
  if (G.flash > 0) { ctx.fillStyle = `rgba(255,255,255,${G.flash})`; ctx.fillRect(0, 0, cv.width, cv.height); }
  if (G.hint > 0) {
    const a = Math.min(1, G.hint / .8);
    ctx.globalAlpha = a; ctx.fillStyle = 'rgba(7,6,13,.8)';
    ctx.fillRect(cv.width / 2 - 170, cv.height - 56, 340, 34);
    ctx.fillStyle = '#ff3df0'; ctx.font = 'italic 18px ui-monospace,Menlo,Consolas,monospace';
    ctx.textAlign = 'center'; ctx.fillText(CFG.HINT_TEXT, cv.width / 2, cv.height - 33);
    ctx.globalAlpha = 1;
  }
  if (debug) {   // hanya buat programmer: tekan ` atau F3
    ctx.fillStyle = '#ffe14d'; ctx.font = '12px ui-monospace,monospace'; ctx.textAlign = 'left';
    ctx.fillText(`steps ${G.steps}/${G.req}  hint@${G.req / 2}`, 36, 20);
  }
  ctx.restore();
}

/* ============================================================
   MAIN MENU - tombol START (atau Enter / Space) memulai game
   ============================================================ */
function startGame(cont) {   // cont = true -> Continue dari checkpoint tersimpan; false -> New Game dari level 1
  if (started) return;
  const p = cont ? loadProgress() : null;
  if (!cont && loadProgress() && !confirm('Mulai game baru? Progres tersimpan akan terhapus.')) return;
  started = true;
  document.body.classList.remove('menu-open');
  $('menu').style.display = 'none';
  K.clear();
  if (p) reset(p.level, { score: p.score, lives: p.lives, defeated: p.defeated });
  else { saveProgress(null); reset(); }
}
function refreshMenu() {   // tombol Continue hanya muncul kalau ada progres
  const p = loadProgress(), b = $('continueBtn');
  b.hidden = !p;
  if (p) $('contInfo').textContent = 'LEVEL ' + (p.level + 1) + ' · SKOR ' + p.score;
}
function showMenu() {   // kembali ke main menu
  started = false; K.clear(); reset();
  refreshMenu();
  document.body.classList.add('menu-open'); $('menu').style.display = '';
}
$('startBtn').onclick = () => startGame(false);      // NEW GAME
$('continueBtn').onclick = () => startGame(true);    // CONTINUE
refreshMenu();
addEventListener('keydown', e => {   // Enter / Space di menu: Continue kalau ada progres, kalau tidak New Game
  if (started || !(e.code === 'Enter' || e.code === 'Space') || !$('settings').hidden || (e.target.closest && e.target.closest('button'))) return;
  e.preventDefault(); startGame(!!loadProgress());
});

/* ============================================================
   BGM mengikuti keadaan game: menu / hide / hunter; senyap saat menang-kalah (diganti jingle)
   ============================================================ */
function syncAudio() {
  AUDIO.music(!started ? 'menu' : (G.over || G.won) ? null : G.mode === 'hunter' ? 'hunter' : 'hide');
  AUDIO.duck(started && G.paused);   // BGM mengecil saat pause
}

/* ============================================================
   GAME LOOP
   ============================================================ */
reset();
let prev = performance.now();
(function loop(t) {
  const dt = Math.min(.05, (t - prev) / 1000); prev = t;
  if (started) update(dt);
  syncAudio();
  render(); hud();
  requestAnimationFrame(loop);
})(prev);