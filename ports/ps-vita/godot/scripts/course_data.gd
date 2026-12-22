extends RefCounted
## 🟢 HOW IT WORKS: This is the Vita course's readable level data.
## 🟣 BEGINNER TIP: Each row is a string. Keep every row in a section the same length.
## Symbols: = floor, # block, ^ spike, v ceiling spike, * jump pad, space = empty.

static func get_sections() -> Array:
	return [
		{"name":"Black box", "view":"side", "dark":false, "map":[
			"    |    |    |    |    |    |    |    |    |    |    |    ",
			"    |    |    |    |  ^ |    |  ^ |    | ^^ |    |  ^ |    ",
			"====|====|====|====|====|====|====|====|====|====|====|===="]},
		{"name":"Stretch", "view":"side", "dark":false, "map":[
			"    |    |    |    |    |    |    |    ",
			"    |    | ^^ |    |  ^ |  ^ |    |    ",
			"====|====|====|====|====|====|====|===="]},
		{"name":"Dust trail", "view":"side", "dark":false, "map":[
			"    |    |    |    |    |    |    |    ",
			"    |    |  ##|####|##  |    |    |    ",
			"====|====|====|====|====|====|=   |===="]},
		{"name":"Foreground motion", "view":"side", "dark":false, "map":[
			"    |    |    |    |    |    |    |    |    |    |    |    ",
			"    |    |    |  ##|##  |    |    |    |    |    |    |    ",
			"    |    |  ##|####|##^^|    |    | ^^ |    |  ^ |  ^ |    ",
			"====|====|====|====|====|====|====|====|====|====|====|===="]},
		{"name":"Combined 2D", "view":"near", "dark":true, "map":[
			"    |    |    |    |    |    |    |    |    | ## |    |    ",
			"    |    |    |    |    |    |    |  ##|#   | vv |    |    ",
			"    |    |    | ^^ |    |  ^ |    |* ##|#   |    | ^^ |    ",
			"====|====|====|====|=   |====|====|====|====|====|====|===="]},
		{"name":"Low camera", "view":"low", "dark":false, "map":[
			"    |    |    |    |    |    |    |    |    |    |    |    ",
			"    |    |    |  ^ |    |  ^ |    | ^^ |    |  ^ |  ^ |    ",
			"====|====|====|====|====|====|====|====|====|====|====|===="]},
		{"name":"Dynamic FOV", "view":"chase", "dark":false, "map":[
			"    |    |    |    |    |    |    |    |    |    |    |    ",
			"    |    |    |    |    |  ^ |    |    |    |    |  ^ |    ",
			"====|====|====|=   |====|====|====|=   |====|=   |====|===="]},
		{"name":"Camera lag", "view":"near", "dark":false, "map":[
			"    |    |    |    |    |    |    |    |    |    |    |    ",
			"    |    |    |    |    |  ^ |  ^ |    |    |    |    |    ",
			"    |    |    |  ##|####|####|####|##  |    | ^^ |    |    ",
			"====|====|====|====|====|====|====|====|====|====|====|===="]},
		{"name":"Radial streaks", "view":"chase", "dark":true, "map":[
			"    |    |    |    |    |    |    |    |    |    |    |    ",
			"    |    |    | ^^ |  ^ |    | ^^ |  ^ |    |    |  ^ |    ",
			"====|====|====|====|====|====|====|====|====|=   |====|===="]},
		{"name":"Camera banking", "view":"chase", "dark":false, "map":[
			"    |    |    |    |    |    |    |    |    |    |    |    ",
			"    |    |    |    |  ^ |  ^ |    |  ##|##  |    | ^^ |    ",
			"====|====|====|=   |====|====|====|====|====|====|====|===="]},
		{"name":"Peripheral blur", "view":"low", "dark":false, "map":[
			"    |    |    |    |    |  ^ |    |    |    |    |    |    ",
			"    |    |    |    |####|####|    |    |    |    |    |    ",
			"    |    |    |*   |####|####|    | ^^ |    |  ^ |  ^ |    ",
			"====|====|====|====|====|====|====|====|====|====|====|===="]},
		{"name":"Environmental compression", "view":"chase", "dark":false, "map":[
			"    |    |    |    |    |    |    |    |    |    |    |    ",
			"    |    |    |  ^ |  ^ |    | ^^ |    |    |  ^ |  ^ |    ",
			"====|====|====|====|====|====|====|====|=   |====|====|===="]},
		{"name":"Oncoming traffic", "view":"high", "dark":true, "map":[
			"    |    |    |    |    |    |    |    |    |    |    |    ",
			"    |    |    | ^^ |    |  ^ |  ^ |    |    | ^^ |  ^ |    ",
			"====|====|====|====|====|====|====|=   |====|====|====|===="]},
		{"name":"Combined 3D", "view":"flip", "dark":false, "map":[
			"    |    |    |    |    ",
			"    |    |    | ^^ |  ^ ",
			"====|====|====|====|===="]},
		{"name":"Combined 3D", "view":"chase", "dark":true, "map":[
			"    |    |    |    |    ",
			"    |    |    |  ^ |    ",
			"====|====|====|====|=   "]},
		{"name":"Combined 3D", "view":"front", "dark":false, "map":[
			"    |    |    |    |    ",
			"    |    |    |  ^ |  ^ ",
			"====|====|====|====|===="]},
		{"name":"Combined 3D", "view":"low", "dark":true, "map":[
			"    |    |    |    |    |    ",
			"    |    |    | ^^ |  ^ |    ",
			"====|====|====|====|====|===="]},
		{"name":"Finish", "view":"side", "dark":false, "finish":true, "map":[
			"    |    |    |    |    |    ",
			"====|====|====|====|====|===="]}
	]
