/* Popote – classiques belges & français (recettes pour 2 personnes)
   Ingrédients : clé anglaise du dictionnaire + quantité. st = styles : complete, comfort, healthy, simple */
'use strict';

const CLASSICS_RAW = [
['saucisse-puree-compote', 'Saucisses, purée et compote', 'Belgian', 'Pork', 35, 'complete,comfort,simple', '🌭', 'en:Bangers and mash', [
  ['sausages', '4'], ['potatoes', '600 g'], ['milk', '150 ml'], ['butter', '30 g'], ['nutmeg', '1 pinch'], ['apple sauce', '1 jar'], ['salt', ''], ['black pepper', '']],
  ['Éplucher les pommes de terre, les couper en morceaux et les cuire 20 min dans l’eau bouillante salée.', 'Pendant ce temps, cuire les saucisses à la poêle avec une noix de beurre, 15 à 20 min à feu moyen en les retournant.', 'Égoutter les pommes de terre, les écraser avec le beurre et le lait chaud. Saler, poivrer, ajouter la muscade.', 'Servir les saucisses avec la purée et la compote.']],
['stoemp-carottes', 'Stoemp aux carottes et saucisses', 'Belgian', 'Pork', 40, 'complete,comfort,simple', '🥕', 'Stoemp', [
  ['potatoes', '500 g'], ['carrots', '300 g'], ['onion', '1'], ['butter', '30 g'], ['milk', '50 ml'], ['sausages', '4'], ['nutmeg', '1 pinch'], ['salt', ''], ['black pepper', '']],
  ['Éplucher pommes de terre et carottes, les couper en morceaux et les cuire ensemble 20 min dans l’eau salée.', 'Faire revenir l’oignon émincé dans un peu de beurre.', 'Cuire les saucisses à la poêle 15 à 20 min.', 'Égoutter les légumes, les écraser grossièrement avec le beurre, le lait et l’oignon. Assaisonner (sel, poivre, muscade).', 'Servir le stoemp avec les saucisses.']],
['stoemp-poireaux', 'Stoemp aux poireaux et lard', 'Belgian', 'Pork', 40, 'complete,comfort,simple', '🥬', 'Stoemp', [
  ['potatoes', '600 g'], ['leeks', '2'], ['bacon', '150 g'], ['butter', '30 g'], ['milk', '50 ml'], ['salt', ''], ['black pepper', '']],
  ['Cuire les pommes de terre épluchées 20 min dans l’eau salée.', 'Émincer les poireaux et les faire fondre 10 min au beurre.', 'Faire dorer les lardons à la poêle.', 'Écraser les pommes de terre avec le lait, mélanger avec les poireaux. Servir avec les lardons dessus.']],
['carbonnades', 'Carbonnades flamandes et frites', 'Belgian', 'Beef', 150, 'complete,comfort', '🍺', 'Carbonade flamande', [
  ['stewing beef', '600 g'], ['onion', '2'], ['brown beer', '330 ml'], ['gingerbread', '2 slices'], ['mustard', '1 tbsp'], ['brown sugar', '1 tbsp'], ['butter', '30 g'], ['plain flour', '1 tbsp'], ['bay leaf', '1'], ['thyme', '2 sprigs'], ['frozen chips', '500 g'], ['salt', ''], ['black pepper', '']],
  ['Couper la viande en cubes, la fariner légèrement et la faire dorer au beurre dans une cocotte. Réserver.', 'Faire revenir les oignons émincés dans la même cocotte.', 'Remettre la viande, verser la bière, ajouter le thym, le laurier et la cassonade.', 'Tartiner les tranches de pain d’épices de moutarde et les poser sur le dessus.', 'Couvrir et laisser mijoter 2 h à feu doux en remuant de temps en temps. Saler, poivrer.', 'Cuire les frites et servir.']],
['boulets-liegeoise', 'Boulets à la liégeoise et frites', 'Belgian', 'Beef', 60, 'complete,comfort', '🧆', 'Boulets à la liégeoise', [
  ['mixed mince', '500 g'], ['eggs', '1'], ['breadcrumbs', '40 g'], ['onion', '3'], ['liege syrup', '3 tbsp'], ['beef stock', '300 ml'], ['brown sugar', '1 tbsp'], ['red wine vinegar', '1 tbsp'], ['butter', '30 g'], ['thyme', '1 sprig'], ['bay leaf', '1'], ['frozen chips', '500 g'], ['salt', ''], ['black pepper', '']],
  ['Mélanger le haché, l’œuf, la chapelure, sel et poivre. Former 4 gros boulets.', 'Les faire dorer au beurre dans une cocotte, puis réserver.', 'Faire fondre les oignons émincés, ajouter la cassonade et le vinaigre.', 'Ajouter le sirop de Liège, le bouillon, le thym et le laurier. Remettre les boulets et mijoter 30 min.', 'Servir avec des frites.']],
['vol-au-vent', 'Vol-au-vent et frites', 'Belgian', 'Chicken', 50, 'complete,comfort', '🥐', 'Bouchée à la reine', [
  ['chicken breast', '300 g'], ['mushrooms', '200 g'], ['vol-au-vent cases', '4'], ['chicken stock', '400 ml'], ['butter', '30 g'], ['plain flour', '30 g'], ['double cream', '100 ml'], ['lemon juice', '1 tbsp'], ['frozen chips', '500 g'], ['salt', ''], ['black pepper', '']],
  ['Pocher le poulet 15 min dans le bouillon, puis le couper en dés. Garder le bouillon.', 'Faire revenir les champignons émincés au beurre.', 'Roux : faire fondre le beurre, ajouter la farine, puis verser le bouillon en fouettant jusqu’à épaississement.', 'Ajouter la crème, le jus de citron, le poulet et les champignons. Assaisonner.', 'Réchauffer les bouchées 5 min au four, les garnir et servir avec des frites.']],
['moules-frites', 'Moules-frites', 'Belgian', 'Seafood', 30, 'complete,simple', '🦪', 'Moules-frites', [
  ['mussels', '2 kg'], ['celery', '2 stalks'], ['onion', '1'], ['butter', '20 g'], ['white wine', '100 ml'], ['parsley', '1 bunch'], ['frozen chips', '500 g'], ['black pepper', '']],
  ['Nettoyer les moules et jeter celles qui sont ouvertes.', 'Dans une grande casserole, faire revenir l’oignon et le céleri émincés au beurre.', 'Ajouter les moules, le vin blanc et le poivre. Couvrir et cuire 6 à 8 min à feu vif en secouant.', 'Parsemer de persil. Servir avec des frites.']],
['waterzooi', 'Waterzooi de poulet', 'Belgian', 'Chicken', 50, 'complete,comfort,healthy', '🍲', 'Waterzooi', [
  ['chicken breast', '350 g'], ['carrots', '2'], ['leeks', '1'], ['celery', '2 stalks'], ['potatoes', '400 g'], ['chicken stock', '700 ml'], ['double cream', '100 ml'], ['egg yolks', '1'], ['parsley', '1 bunch'], ['salt', ''], ['black pepper', '']],
  ['Couper carottes, poireau et céleri en julienne, les pommes de terre en dés.', 'Porter le bouillon à ébullition, ajouter légumes et poulet. Cuire 25 min.', 'Sortir le poulet, l’effilocher et le remettre.', 'Hors du feu, mélanger la crème et le jaune d’œuf, les verser dans la soupe en remuant. Ajouter le persil et servir.']],
['chicons-gratin', 'Chicons au gratin', 'Belgian', 'Pork', 60, 'complete,comfort,simple', '🥬', 'Chicon au gratin', [
  ['chicory', '4'], ['ham', '4 slices'], ['butter', '40 g'], ['plain flour', '40 g'], ['milk', '500 ml'], ['grated cheese', '100 g'], ['nutmeg', '1 pinch'], ['potatoes', '500 g'], ['salt', ''], ['black pepper', '']],
  ['Cuire les chicons entiers 20 min à l’eau ou à la poêle, puis bien les égoutter (les presser).', 'Préparer une béchamel : beurre fondu + farine, puis le lait en fouettant. Ajouter la moitié du fromage, sel, poivre, muscade.', 'Enrouler chaque chicon dans une tranche de jambon, les placer dans un plat.', 'Napper de béchamel, parsemer du reste du fromage et gratiner 20 min à 200 °C.', 'Servir avec une purée ou des pommes de terre vapeur.']],
['steak-frites', 'Steak, frites et salade', 'Belgian', 'Beef', 25, 'complete,simple', '🥩', 'Steak frites', [
  ['steak', '2'], ['frozen chips', '500 g'], ['mixed salad', '1 bag'], ['tomatoes', '2'], ['butter', '20 g'], ['olive oil', '2 tbsp'], ['red wine vinegar', '1 tbsp'], ['mustard', '1 tsp'], ['salt', ''], ['black pepper', '']],
  ['Cuire les frites (friteuse ou four).', 'Sortir les steaks 15 min avant. Les cuire au beurre dans une poêle bien chaude, 2 à 3 min par face selon la cuisson voulue.', 'Vinaigrette : moutarde, vinaigre, huile, sel, poivre. Assaisonner la salade et les tomates.', 'Servir aussitôt.']],
['americain-frites', 'Filet américain, frites et salade', 'Belgian', 'Beef', 20, 'simple', '🥩', 'Filet américain', [
  ['filet americain', '300 g'], ['frozen chips', '500 g'], ['mixed salad', '1 bag'], ['tomatoes', '1'], ['olive oil', '1 tbsp'], ['red wine vinegar', '1 tsp']],
  ['Cuire les frites.', 'Préparer une salade avec les tomates et une vinaigrette simple.', 'Servir le filet américain bien frais avec les frites et la salade.']],
['pain-de-viande', 'Pain de viande, purée et haricots', 'Belgian', 'Beef', 70, 'complete,comfort,simple', '🍖', 'Pain de viande', [
  ['mixed mince', '500 g'], ['eggs', '1'], ['breadcrumbs', '50 g'], ['onion', '1'], ['milk', '200 ml'], ['potatoes', '600 g'], ['butter', '30 g'], ['green beans', '300 g'], ['nutmeg', '1 pinch'], ['salt', ''], ['black pepper', '']],
  ['Préchauffer le four à 180 °C.', 'Mélanger le haché, l’œuf, la chapelure, l’oignon haché, sel, poivre et muscade. Former un pain dans un plat.', 'Cuire 50 min au four.', 'Cuire les pommes de terre 20 min et en faire une purée avec le lait et le beurre.', 'Cuire les haricots 10 min à l’eau salée. Servir en tranches.']],
['hutsepot', 'Hutsepot (potée de légumes et saucisses)', 'Belgian', 'Pork', 60, 'complete,comfort,healthy', '🍲', 'Hochepot', [
  ['potatoes', '500 g'], ['carrots', '3'], ['leeks', '1'], ['cabbage', '1/4'], ['onion', '1'], ['sausages', '4'], ['beef stock', '500 ml'], ['thyme', '1 sprig'], ['bay leaf', '1'], ['salt', ''], ['black pepper', '']],
  ['Couper tous les légumes en gros morceaux.', 'Faire dorer les saucisses dans une cocotte.', 'Ajouter les légumes, le bouillon, le thym et le laurier.', 'Couvrir et laisser mijoter 40 min. Assaisonner et servir.']],
['croque-monsieur', 'Croque-monsieur et salade', 'French', 'Pork', 15, 'simple,comfort', '🥪', 'Croque-monsieur', [
  ['sliced bread', '4 slices'], ['ham', '2 slices'], ['grated cheese', '80 g'], ['butter', '20 g'], ['mixed salad', '1 bag'], ['olive oil', '1 tbsp'], ['red wine vinegar', '1 tsp']],
  ['Beurrer les tranches de pain sur une face.', 'Sur le côté non beurré : jambon et fromage, refermer (beurre à l’extérieur).', 'Cuire 3 min par face dans une poêle ou un appareil à croque, ou 10 min au four à 200 °C.', 'Servir avec la salade assaisonnée.']],
['omelette-fromage', 'Omelette au fromage et salade', 'French', 'Vegetarian', 10, 'simple,healthy', '🍳', 'Omelette', [
  ['eggs', '5'], ['grated cheese', '50 g'], ['butter', '10 g'], ['mixed salad', '1 bag'], ['tomatoes', '1'], ['olive oil', '1 tbsp'], ['salt', ''], ['black pepper', '']],
  ['Battre les œufs avec sel et poivre.', 'Faire fondre le beurre dans une poêle, verser les œufs.', 'Quand ils commencent à prendre, ajouter le fromage, plier l’omelette en deux.', 'Servir avec la salade et la tomate.']],
['omelette-pdt', 'Omelette aux pommes de terre', 'Spanish', 'Vegetarian', 35, 'complete,simple,comfort', '🍳', 'Tortilla de patatas', [
  ['eggs', '5'], ['potatoes', '400 g'], ['onion', '1'], ['olive oil', '3 tbsp'], ['mixed salad', '1 bag'], ['salt', ''], ['black pepper', '']],
  ['Couper les pommes de terre en fines rondelles et l’oignon en lamelles.', 'Les cuire 20 min à feu doux dans l’huile, à couvert.', 'Battre les œufs, ajouter les pommes de terre, saler, poivrer.', 'Remettre dans la poêle, cuire 5 min, retourner à l’aide d’une assiette et cuire encore 3 min. Servir avec la salade.']],
['spaghetti-bolo', 'Spaghetti bolognaise', 'Italian', 'Pasta', 45, 'complete,comfort,simple', '🍝', 'Spaghetti alla bolognese', [
  ['spaghetti', '200 g'], ['minced beef', '300 g'], ['onion', '1'], ['carrots', '1'], ['garlic', '1 clove'], ['passata', '400 ml'], ['tomato puree', '1 tbsp'], ['olive oil', '1 tbsp'], ['oregano', '1 tsp'], ['parmesan', '30 g'], ['salt', ''], ['black pepper', '']],
  ['Faire revenir l’oignon, la carotte et l’ail hachés dans l’huile.', 'Ajouter le haché et le faire dorer en l’émiettant.', 'Ajouter le coulis, le concentré et l’origan. Laisser mijoter 25 min. Saler, poivrer.', 'Cuire les spaghetti, égoutter, servir avec la sauce et le parmesan.']],
['lasagnes', 'Lasagnes à la bolognaise', 'Italian', 'Pasta', 75, 'complete,comfort', '🍝', 'Lasagne', [
  ['lasagne sheets', '8'], ['minced beef', '350 g'], ['onion', '1'], ['garlic', '1 clove'], ['passata', '500 ml'], ['butter', '30 g'], ['plain flour', '30 g'], ['milk', '400 ml'], ['grated cheese', '80 g'], ['nutmeg', '1 pinch'], ['salt', ''], ['black pepper', '']],
  ['Préparer une bolognaise : oignon, ail, haché puis coulis. Mijoter 20 min.', 'Préparer une béchamel avec beurre, farine et lait. Assaisonner (sel, poivre, muscade).', 'Dans un plat : sauce, feuilles de lasagne, béchamel… et recommencer. Finir par béchamel et fromage.', 'Cuire 35 min à 180 °C.']],
['carbonara', 'Pâtes carbonara', 'Italian', 'Pasta', 20, 'simple,comfort', '🥓', 'Spaghetti alla carbonara', [
  ['spaghetti', '200 g'], ['bacon', '150 g'], ['eggs', '2'], ['parmesan', '50 g'], ['black pepper', '']],
  ['Cuire les pâtes dans l’eau salée.', 'Faire dorer les lardons sans matière grasse.', 'Battre les œufs avec le parmesan et beaucoup de poivre.', 'Hors du feu, mélanger les pâtes égouttées (garder un peu d’eau de cuisson), les lardons et les œufs. Ajouter un peu d’eau de cuisson pour rendre crémeux.']],
['pates-jambon-creme', 'Pâtes jambon-crème-fromage', 'French', 'Pasta', 20, 'simple,comfort', '🍝', 'en:Pasta', [
  ['penne', '200 g'], ['ham', '4 slices'], ['double cream', '150 ml'], ['grated cheese', '60 g'], ['frozen peas', '100 g'], ['salt', ''], ['black pepper', '']],
  ['Cuire les pâtes, ajouter les petits pois 3 min avant la fin.', 'Couper le jambon en lanières.', 'Égoutter, remettre dans la casserole avec la crème, le jambon et le fromage. Poivrer et servir.']],
['gratin-pates', 'Gratin de macaronis au jambon', 'French', 'Pasta', 35, 'complete,comfort,simple', '🧀', 'Gratin de pâtes', [
  ['macaroni', '200 g'], ['ham', '4 slices'], ['double cream', '200 ml'], ['milk', '100 ml'], ['grated cheese', '100 g'], ['nutmeg', '1 pinch'], ['salt', ''], ['black pepper', '']],
  ['Cuire les macaronis 2 min de moins qu’indiqué.', 'Mélanger avec le jambon en dés, la crème, le lait, la moitié du fromage, sel, poivre, muscade.', 'Verser dans un plat, parsemer de fromage et gratiner 15 min à 200 °C.']],
['pates-thon', 'Pâtes au thon et à la tomate', 'Italian', 'Pasta', 20, 'simple,healthy', '🐟', 'en:Tuna casserole', [
  ['penne', '200 g'], ['tinned tuna', '1 can'], ['chopped tomatoes', '400 g'], ['onion', '1'], ['garlic', '1 clove'], ['olive oil', '1 tbsp'], ['olives', '10'], ['oregano', '1 tsp'], ['salt', ''], ['black pepper', '']],
  ['Cuire les pâtes.', 'Faire revenir oignon et ail dans l’huile, ajouter les tomates et l’origan, laisser cuire 10 min.', 'Ajouter le thon émietté et les olives, réchauffer.', 'Mélanger avec les pâtes et servir.']],
['pates-pesto-poulet', 'Pâtes au pesto et poulet', 'Italian', 'Pasta', 20, 'complete,simple', '🌿', 'en:Pesto', [
  ['penne', '200 g'], ['chicken breast', '250 g'], ['pesto', '4 tbsp'], ['cherry tomatoes', '150 g'], ['parmesan', '30 g'], ['olive oil', '1 tbsp'], ['salt', ''], ['black pepper', '']],
  ['Cuire les pâtes.', 'Couper le poulet en dés et le faire dorer dans l’huile 8 min.', 'Mélanger pâtes, poulet, pesto et tomates cerises coupées en deux.', 'Parsemer de parmesan.']],
['gnocchis-tomate', 'Gnocchis à la tomate et mozzarella', 'Italian', 'Vegetarian', 20, 'simple,comfort', '🍅', 'Gnocchi', [
  ['gnocchi', '500 g'], ['passata', '400 ml'], ['garlic', '1 clove'], ['mozzarella', '1'], ['basil', '1 bunch'], ['olive oil', '1 tbsp'], ['salt', ''], ['black pepper', '']],
  ['Faire chauffer l’ail dans l’huile, ajouter le coulis, cuire 10 min.', 'Cuire les gnocchis (ils remontent à la surface quand ils sont prêts).', 'Mélanger avec la sauce dans un plat, ajouter la mozzarella en morceaux.', 'Gratiner 10 min à 200 °C, ajouter le basilic.']],
['risotto-champignons', 'Risotto aux champignons', 'Italian', 'Vegetarian', 35, 'comfort', '🍄', 'Risotto', [
  ['risotto rice', '160 g'], ['mushrooms', '250 g'], ['onion', '1'], ['vegetable stock', '700 ml'], ['white wine', '50 ml'], ['butter', '20 g'], ['parmesan', '40 g'], ['olive oil', '1 tbsp'], ['salt', ''], ['black pepper', '']],
  ['Faire revenir les champignons émincés, réserver.', 'Faire fondre l’oignon haché dans l’huile, ajouter le riz et le nacrer 2 min.', 'Verser le vin, puis le bouillon chaud louche par louche en remuant, pendant 18 min.', 'Ajouter les champignons, le beurre et le parmesan. Servir aussitôt.']],
['hachis-parmentier', 'Hachis parmentier', 'French', 'Beef', 60, 'complete,comfort,simple', '🥔', 'Hachis parmentier', [
  ['minced beef', '350 g'], ['potatoes', '700 g'], ['onion', '1'], ['milk', '150 ml'], ['butter', '30 g'], ['grated cheese', '50 g'], ['tomato puree', '1 tbsp'], ['nutmeg', '1 pinch'], ['salt', ''], ['black pepper', '']],
  ['Cuire les pommes de terre 20 min, puis les écraser en purée avec le lait et le beurre.', 'Faire revenir l’oignon puis le haché avec le concentré de tomates. Assaisonner.', 'Dans un plat : la viande, puis la purée par-dessus, puis le fromage.', 'Gratiner 20 min à 200 °C.']],
['gratin-dauphinois', 'Gratin dauphinois et jambon', 'French', 'Pork', 75, 'complete,comfort', '🥔', 'Gratin dauphinois', [
  ['potatoes', '700 g'], ['double cream', '200 ml'], ['milk', '200 ml'], ['garlic', '1 clove'], ['nutmeg', '1 pinch'], ['ham', '4 slices'], ['mixed salad', '1 bag'], ['salt', ''], ['black pepper', '']],
  ['Préchauffer le four à 180 °C. Frotter le plat avec l’ail.', 'Couper les pommes de terre en fines rondelles.', 'Les disposer dans le plat, couvrir du mélange lait-crème assaisonné (sel, poivre, muscade).', 'Cuire 1 h. Servir avec le jambon et la salade.']],
['quiche-lorraine', 'Quiche lorraine et salade', 'French', 'Pork', 50, 'comfort,simple', '🥧', 'Quiche lorraine', [
  ['shortcrust pastry', '1'], ['bacon', '200 g'], ['eggs', '3'], ['double cream', '200 ml'], ['milk', '100 ml'], ['grated cheese', '60 g'], ['nutmeg', '1 pinch'], ['mixed salad', '1 bag'], ['salt', ''], ['black pepper', '']],
  ['Préchauffer le four à 200 °C. Étaler la pâte dans un moule.', 'Faire dorer les lardons et les répartir sur la pâte.', 'Battre œufs, crème, lait, fromage, poivre et muscade, verser sur les lardons.', 'Cuire 30 min. Servir avec une salade.']],
['quiche-poireaux', 'Quiche aux poireaux', 'French', 'Vegetarian', 50, 'comfort,healthy', '🥧', 'Flamiche', [
  ['shortcrust pastry', '1'], ['leeks', '3'], ['eggs', '3'], ['double cream', '200 ml'], ['grated cheese', '60 g'], ['butter', '20 g'], ['mixed salad', '1 bag'], ['salt', ''], ['black pepper', '']],
  ['Émincer les poireaux et les faire fondre 15 min au beurre.', 'Étaler la pâte dans un moule, ajouter les poireaux.', 'Battre œufs, crème, fromage, sel, poivre et verser.', 'Cuire 30 min à 200 °C. Servir avec une salade.']],
['poulet-roti', 'Poulet rôti et pommes de terre au four', 'French', 'Chicken', 90, 'complete,comfort,simple', '🍗', 'en:Roast chicken', [
  ['whole chicken', '1'], ['potatoes', '600 g'], ['garlic', '4 cloves'], ['thyme', '3 sprigs'], ['butter', '20 g'], ['olive oil', '2 tbsp'], ['salt', ''], ['black pepper', '']],
  ['Préchauffer le four à 200 °C.', 'Frotter le poulet de beurre, sel et poivre. Le poser dans un plat.', 'Ajouter autour les pommes de terre en morceaux, l’ail et le thym, arroser d’huile.', 'Cuire 1 h 15 en arrosant de temps en temps avec le jus.']],
['cuisses-poulet-legumes', 'Cuisses de poulet et légumes au four', 'French', 'Chicken', 55, 'complete,healthy,simple', '🍗', 'en:Roast chicken', [
  ['chicken thighs', '4'], ['potatoes', '400 g'], ['carrots', '2'], ['courgette', '1'], ['red pepper', '1'], ['onion', '1'], ['olive oil', '2 tbsp'], ['paprika', '1 tsp'], ['herbes de provence', '1 tsp'], ['salt', ''], ['black pepper', '']],
  ['Préchauffer le four à 200 °C.', 'Couper tous les légumes en morceaux, les mélanger avec l’huile, les herbes, sel et poivre.', 'Poser les cuisses de poulet par-dessus, saupoudrer de paprika.', 'Cuire 45 min.']],
['poulet-creme-champignons', 'Poulet à la crème et champignons, riz', 'French', 'Chicken', 30, 'complete,comfort,simple', '🍄', 'Poulet à la crème', [
  ['chicken breast', '300 g'], ['mushrooms', '250 g'], ['onion', '1'], ['double cream', '150 ml'], ['butter', '20 g'], ['rice', '150 g'], ['salt', ''], ['black pepper', '']],
  ['Cuire le riz.', 'Faire dorer le poulet en morceaux au beurre, réserver.', 'Faire revenir l’oignon et les champignons émincés 8 min.', 'Remettre le poulet, ajouter la crème, laisser réduire 5 min. Assaisonner et servir avec le riz.']],
['poulet-basquaise', 'Poulet basquaise et riz', 'French', 'Chicken', 50, 'complete,healthy', '🫑', 'Poulet basquaise', [
  ['chicken thighs', '4'], ['red pepper', '1'], ['green pepper', '1'], ['onion', '1'], ['garlic', '2 cloves'], ['chopped tomatoes', '400 g'], ['olive oil', '2 tbsp'], ['paprika', '1 tsp'], ['rice', '150 g'], ['salt', ''], ['black pepper', '']],
  ['Faire dorer le poulet dans l’huile, réserver.', 'Faire revenir oignon, ail et poivrons en lanières 10 min.', 'Ajouter les tomates, le paprika et le poulet. Couvrir et mijoter 30 min.', 'Servir avec le riz.']],
['poulet-curry-coco', 'Poulet curry-coco et riz', 'Indian', 'Chicken', 30, 'complete,comfort,simple', '🍛', 'en:Chicken curry', [
  ['chicken breast', '300 g'], ['onion', '1'], ['coconut milk', '400 ml'], ['curry powder', '2 tsp'], ['frozen peas', '100 g'], ['rice', '150 g'], ['olive oil', '1 tbsp'], ['salt', '']],
  ['Cuire le riz.', 'Faire revenir l’oignon et le poulet en dés dans l’huile.', 'Ajouter le curry, puis le lait de coco et les petits pois. Mijoter 15 min.', 'Servir avec le riz.']],
['escalope-dinde', 'Escalopes de dinde à la crème, tagliatelles', 'French', 'Chicken', 25, 'complete,simple', '🦃', 'Escalope', [
  ['turkey escalope', '2'], ['mushrooms', '200 g'], ['double cream', '150 ml'], ['butter', '20 g'], ['tagliatelle', '200 g'], ['salt', ''], ['black pepper', '']],
  ['Cuire les tagliatelles.', 'Cuire les escalopes au beurre 4 min par face, réserver.', 'Faire revenir les champignons, ajouter la crème et laisser réduire.', 'Servir les escalopes nappées de sauce avec les pâtes.']],
['cordon-bleu', 'Cordon bleu, purée et petits pois-carottes', 'Belgian', 'Chicken', 30, 'complete,simple,comfort', '🍗', 'Cordon bleu (cuisine)', [
  ['cordon bleu', '2'], ['potatoes', '500 g'], ['milk', '100 ml'], ['butter', '30 g'], ['frozen peas', '150 g'], ['carrots', '2'], ['salt', ''], ['black pepper', '']],
  ['Cuire les pommes de terre 20 min et en faire une purée avec lait et beurre.', 'Cuire les carottes en rondelles 10 min, ajouter les petits pois 5 min.', 'Cuire les cordons bleus à la poêle 6 à 8 min par face.', 'Servir le tout ensemble.']],
['steak-hache-puree', 'Steak haché, purée et haricots verts', 'French', 'Beef', 30, 'complete,simple', '🍔', 'Steak haché', [
  ['minced beef', '300 g'], ['potatoes', '500 g'], ['milk', '100 ml'], ['butter', '30 g'], ['green beans', '300 g'], ['salt', ''], ['black pepper', '']],
  ['Cuire les pommes de terre et faire la purée.', 'Cuire les haricots verts 10 min à l’eau salée.', 'Former 2 steaks hachés et les cuire 3 à 4 min par face.', 'Servir avec la purée et les haricots.']],
['boeuf-bourguignon', 'Bœuf bourguignon', 'French', 'Beef', 180, 'complete,comfort', '🍷', 'Bœuf bourguignon', [
  ['stewing beef', '600 g'], ['red wine', '500 ml'], ['carrots', '3'], ['onion', '2'], ['bacon', '100 g'], ['mushrooms', '200 g'], ['plain flour', '1 tbsp'], ['bouquet garni', '1'], ['garlic', '2 cloves'], ['olive oil', '1 tbsp'], ['potatoes', '500 g'], ['salt', ''], ['black pepper', '']],
  ['Faire dorer la viande en cubes dans l’huile, puis les lardons.', 'Ajouter oignons et carottes, saupoudrer de farine.', 'Verser le vin, ajouter l’ail et le bouquet garni. Couvrir et mijoter 2 h 30.', 'Ajouter les champignons 20 min avant la fin. Servir avec des pommes de terre vapeur.']],
['blanquette', 'Blanquette de veau et riz', 'French', 'Beef', 120, 'complete,comfort', '🥘', 'Blanquette de veau', [
  ['veal', '600 g'], ['carrots', '2'], ['onion', '1'], ['mushrooms', '200 g'], ['chicken stock', '700 ml'], ['double cream', '150 ml'], ['egg yolks', '1'], ['lemon juice', '1 tbsp'], ['butter', '20 g'], ['plain flour', '20 g'], ['rice', '150 g'], ['salt', ''], ['black pepper', '']],
  ['Mettre la viande en morceaux dans le bouillon avec carottes et oignon. Mijoter 1 h 30.', 'Faire revenir les champignons au beurre.', 'Faire un roux (beurre + farine), y verser une partie du bouillon filtré.', 'Hors du feu, ajouter crème, jaune d’œuf et citron. Remettre viande et légumes. Servir avec le riz.']],
['chili-con-carne', 'Chili con carne et riz', 'Mexican', 'Beef', 45, 'complete,comfort,simple', '🌶️', 'Chili con carne', [
  ['minced beef', '300 g'], ['kidney beans', '1 can'], ['chopped tomatoes', '400 g'], ['onion', '1'], ['red pepper', '1'], ['garlic', '1 clove'], ['cumin', '1 tsp'], ['chilli powder', '1 tsp'], ['rice', '150 g'], ['olive oil', '1 tbsp'], ['salt', '']],
  ['Faire revenir oignon, ail et poivron dans l’huile.', 'Ajouter le haché et le faire dorer, puis les épices.', 'Ajouter tomates et haricots égouttés, mijoter 25 min.', 'Servir avec le riz.']],
['tomates-farcies', 'Tomates farcies et riz', 'French', 'Beef', 60, 'complete,comfort', '🍅', 'Tomate farcie', [
  ['tomatoes', '6'], ['mixed mince', '300 g'], ['onion', '1'], ['garlic', '1 clove'], ['breadcrumbs', '30 g'], ['eggs', '1'], ['parsley', '1 bunch'], ['rice', '150 g'], ['salt', ''], ['black pepper', '']],
  ['Couper le chapeau des tomates et les vider.', 'Mélanger le haché, l’oignon, l’ail, le persil, la chapelure, l’œuf, sel et poivre.', 'Farcir les tomates, remettre les chapeaux. Cuire 45 min à 180 °C.', 'Servir avec le riz.']],
['courgettes-farcies', 'Courgettes farcies', 'French', 'Beef', 50, 'complete,healthy', '🥒', 'Courgette farcie', [
  ['courgette', '2'], ['minced beef', '250 g'], ['onion', '1'], ['grated cheese', '50 g'], ['rice', '120 g'], ['olive oil', '1 tbsp'], ['salt', ''], ['black pepper', '']],
  ['Couper les courgettes en deux et les creuser. Hacher la chair.', 'Faire revenir oignon, chair de courgette et haché.', 'Remplir les courgettes, parsemer de fromage, cuire 35 min à 180 °C.', 'Servir avec le riz.']],
['ratatouille', 'Ratatouille, œufs et riz', 'French', 'Vegetarian', 50, 'complete,healthy', '🍆', 'Ratatouille', [
  ['aubergine', '1'], ['courgette', '1'], ['red pepper', '1'], ['tomatoes', '3'], ['onion', '1'], ['garlic', '2 cloves'], ['olive oil', '3 tbsp'], ['herbes de provence', '1 tsp'], ['eggs', '2'], ['rice', '150 g'], ['salt', ''], ['black pepper', '']],
  ['Couper tous les légumes en dés.', 'Les faire revenir dans l’huile avec l’oignon et l’ail, ajouter les herbes.', 'Couvrir et mijoter 35 min.', 'Servir avec le riz et un œuf au plat.']],
['saumon-papillote', 'Saumon en papillote, riz et haricots', 'French', 'Seafood', 30, 'complete,healthy,simple', '🐟', 'Papillote', [
  ['salmon fillet', '2'], ['lemon', '1'], ['dill', '1 bunch'], ['green beans', '250 g'], ['rice', '150 g'], ['olive oil', '1 tbsp'], ['salt', ''], ['black pepper', '']],
  ['Préchauffer le four à 200 °C.', 'Poser chaque pavé sur du papier cuisson avec rondelles de citron, aneth, huile, sel et poivre. Fermer.', 'Cuire 15 min. Pendant ce temps, cuire le riz et les haricots.', 'Servir.']],
['cabillaud-puree', 'Cabillaud, purée et épinards', 'French', 'Seafood', 30, 'complete,healthy', '🐟', 'en:Cod as food', [
  ['cod', '2'], ['potatoes', '500 g'], ['milk', '100 ml'], ['butter', '30 g'], ['spinach', '300 g'], ['lemon', '1'], ['salt', ''], ['black pepper', '']],
  ['Faire une purée avec les pommes de terre, le lait et la moitié du beurre.', 'Faire tomber les épinards dans une poêle avec un peu de beurre.', 'Cuire le cabillaud 4 min par face au beurre, ajouter un filet de citron.', 'Servir ensemble.']],
['poisson-pane', 'Poisson pané, purée et petits pois', 'French', 'Seafood', 25, 'complete,simple', '🐟', 'en:Fish finger', [
  ['breaded fish', '4'], ['potatoes', '500 g'], ['milk', '100 ml'], ['butter', '20 g'], ['frozen peas', '200 g'], ['lemon', '1'], ['salt', '']],
  ['Faire une purée.', 'Cuire le poisson pané à la poêle ou au four selon le paquet.', 'Cuire les petits pois 5 min.', 'Servir avec un quartier de citron.']],
['cotes-porc-moutarde', 'Côtes de porc à la moutarde et pommes de terre', 'French', 'Pork', 35, 'complete,simple', '🐖', 'en:Pork chop', [
  ['pork chops', '2'], ['mustard', '1 tbsp'], ['double cream', '100 ml'], ['potatoes', '500 g'], ['green beans', '250 g'], ['butter', '20 g'], ['salt', ''], ['black pepper', '']],
  ['Cuire les pommes de terre et les haricots.', 'Cuire les côtes au beurre 5 min par face. Réserver.', 'Dans la poêle, mélanger crème et moutarde, laisser réduire 2 min.', 'Napper les côtes et servir.']],
['roti-porc-compote', 'Rôti de porc, compote et pommes de terre', 'Belgian', 'Pork', 75, 'complete,comfort,simple', '🐖', 'en:Roast pork', [
  ['pork roast', '600 g'], ['potatoes', '600 g'], ['apple sauce', '1 jar'], ['onion', '1'], ['thyme', '2 sprigs'], ['butter', '20 g'], ['salt', ''], ['black pepper', '']],
  ['Préchauffer le four à 180 °C.', 'Faire dorer le rôti au beurre sur toutes les faces, le mettre dans un plat avec l’oignon, le thym et les pommes de terre en morceaux.', 'Cuire 1 h.', 'Servir en tranches avec la compote.']],
['saucisses-lentilles', 'Saucisses aux lentilles', 'French', 'Pork', 45, 'complete,comfort,healthy', '🫘', 'Petit salé aux lentilles', [
  ['smoked sausage', '1'], ['lentils', '200 g'], ['carrots', '2'], ['onion', '1'], ['bay leaf', '1'], ['thyme', '1 sprig'], ['mustard', '1 tsp'], ['salt', ''], ['black pepper', '']],
  ['Mettre les lentilles, carottes en rondelles, oignon, thym et laurier dans une casserole d’eau froide.', 'Porter à ébullition et cuire 25 min.', 'Ajouter la saucisse et laisser 15 min de plus.', 'Égoutter, assaisonner, servir avec de la moutarde.']],
['choucroute', 'Choucroute garnie', 'French', 'Pork', 60, 'complete,comfort', '🥬', 'Choucroute garnie', [
  ['sauerkraut', '600 g'], ['frankfurters', '4'], ['smoked sausage', '1'], ['bacon', '150 g'], ['potatoes', '400 g'], ['white wine', '150 ml'], ['onion', '1'], ['juniper berries', '5'], ['bay leaf', '1']],
  ['Rincer la choucroute.', 'Faire revenir l’oignon et les lardons, ajouter la choucroute, le vin, le genièvre et le laurier.', 'Couvrir et cuire 40 min. Ajouter les saucisses et les pommes de terre épluchées pour les 25 dernières minutes.', 'Servir bien chaud avec de la moutarde.']],
['tartiflette', 'Tartiflette', 'French', 'Pork', 50, 'complete,comfort', '🧀', 'Tartiflette', [
  ['potatoes', '700 g'], ['reblochon', '1/2'], ['bacon', '150 g'], ['onion', '1'], ['creme fraiche', '100 ml'], ['mixed salad', '1 bag'], ['black pepper', '']],
  ['Cuire les pommes de terre 15 min, les couper en rondelles.', 'Faire revenir l’oignon et les lardons.', 'Dans un plat : pommes de terre, lardons, crème, puis le reblochon coupé en deux par-dessus.', 'Cuire 25 min à 200 °C. Servir avec une salade.']],
['soupe-oignon', 'Soupe à l’oignon gratinée', 'French', 'Vegetarian', 50, 'comfort,simple', '🧅', 'Soupe à l’oignon', [
  ['onion', '4'], ['butter', '30 g'], ['plain flour', '1 tbsp'], ['beef stock', '800 ml'], ['baguette', '1/2'], ['gruyere', '80 g'], ['salt', ''], ['black pepper', '']],
  ['Faire fondre les oignons émincés au beurre 20 min jusqu’à ce qu’ils soient dorés.', 'Saupoudrer de farine, verser le bouillon, cuire 15 min.', 'Verser dans des bols, ajouter des tranches de baguette et le fromage.', 'Gratiner 5 min sous le grill.']],
['soupe-legumes', 'Soupe de légumes maison et tartines', 'Belgian', 'Vegetarian', 40, 'healthy,simple,comfort', '🥣', 'en:Vegetable soup', [
  ['carrots', '3'], ['leeks', '1'], ['potatoes', '2'], ['onion', '1'], ['celery', '1 stalk'], ['vegetable stock', '1 l'], ['bread', '4 slices'], ['butter', '20 g'], ['salt', ''], ['black pepper', '']],
  ['Couper tous les légumes en morceaux.', 'Les faire revenir 5 min au beurre, ajouter le bouillon.', 'Cuire 25 min, puis mixer. Assaisonner.', 'Servir avec des tartines.']],
['veloute-potiron', 'Velouté de potiron', 'French', 'Vegetarian', 35, 'healthy,comfort,simple', '🎃', 'en:Pumpkin soup', [
  ['pumpkin', '800 g'], ['potatoes', '1'], ['onion', '1'], ['vegetable stock', '700 ml'], ['creme fraiche', '2 tbsp'], ['bread', '4 slices'], ['salt', ''], ['black pepper', '']],
  ['Couper potiron, pomme de terre et oignon en morceaux.', 'Les cuire 25 min dans le bouillon.', 'Mixer avec la crème fraîche, assaisonner.', 'Servir avec du pain.']],
['salade-nicoise', 'Salade niçoise', 'French', 'Seafood', 25, 'complete,healthy,simple', '🥗', 'Salade niçoise', [
  ['lettuce', '1'], ['tomatoes', '3'], ['eggs', '2'], ['tinned tuna', '1 can'], ['green beans', '150 g'], ['potatoes', '300 g'], ['olives', '10'], ['anchovy fillets', '4'], ['olive oil', '3 tbsp'], ['red wine vinegar', '1 tbsp'], ['salt', ''], ['black pepper', '']],
  ['Cuire les œufs 9 min, les pommes de terre 15 min et les haricots 8 min.', 'Disposer la salade, les tomates en quartiers, les pommes de terre, les haricots, le thon, les œufs, les olives et les anchois.', 'Arroser de vinaigrette.']],
['salade-cesar', 'Salade César au poulet', 'American', 'Chicken', 25, 'complete,healthy,simple', '🥗', 'Salade César', [
  ['lettuce', '1'], ['chicken breast', '250 g'], ['croutons', '1 bag'], ['parmesan', '40 g'], ['mayonnaise', '2 tbsp'], ['lemon juice', '1 tbsp'], ['garlic', '1 clove'], ['olive oil', '1 tbsp'], ['salt', ''], ['black pepper', '']],
  ['Cuire le poulet à la poêle dans l’huile, le couper en lanières.', 'Sauce : mayonnaise, citron, ail râpé, un peu de parmesan.', 'Mélanger la salade avec la sauce, ajouter poulet, croûtons et copeaux de parmesan.']],
['salade-chevre-chaud', 'Salade de chèvre chaud', 'French', 'Vegetarian', 20, 'simple,healthy', '🧀', 'Salade de chèvre chaud', [
  ['goats cheese', '1'], ['baguette', '1/2'], ['mixed salad', '1 bag'], ['walnuts', '30 g'], ['honey', '1 tbsp'], ['olive oil', '2 tbsp'], ['balsamic vinegar', '1 tbsp']],
  ['Couper la baguette en tranches et le chèvre en rondelles.', 'Poser le chèvre sur le pain, un filet de miel, et passer 5 min sous le grill.', 'Assaisonner la salade, ajouter les noix et les toasts chauds.']],
['salade-pates', 'Salade de pâtes', 'Italian', 'Pasta', 20, 'simple,healthy', '🥗', 'en:Pasta salad', [
  ['fusilli', '200 g'], ['cherry tomatoes', '200 g'], ['mozzarella', '1'], ['ham', '3 slices'], ['cucumber', '1/2'], ['olive oil', '3 tbsp'], ['red wine vinegar', '1 tbsp'], ['basil', '1 bunch'], ['salt', ''], ['black pepper', '']],
  ['Cuire les pâtes, les rincer à l’eau froide.', 'Couper tomates, mozzarella, jambon et concombre.', 'Mélanger le tout avec l’huile, le vinaigre et le basilic.']],
['wraps-poulet', 'Wraps au poulet', 'Mexican', 'Chicken', 20, 'complete,simple', '🌯', 'en:Wrap (food)', [
  ['tortillas', '4'], ['chicken breast', '250 g'], ['lettuce', '1/2'], ['tomatoes', '2'], ['grated cheese', '60 g'], ['sour cream', '4 tbsp'], ['paprika', '1 tsp'], ['olive oil', '1 tbsp'], ['salt', '']],
  ['Cuire le poulet en lanières avec le paprika dans l’huile.', 'Réchauffer les tortillas.', 'Garnir de salade, tomates, poulet, fromage et crème.', 'Rouler et servir.']],
['burger-maison', 'Burger maison et frites', 'American', 'Beef', 30, 'complete,comfort', '🍔', 'Hamburger', [
  ['burger buns', '2'], ['minced beef', '300 g'], ['cheddar', '2 slices'], ['lettuce', '2 leaves'], ['tomatoes', '1'], ['onion', '1'], ['gherkins', '4'], ['ketchup', '2 tbsp'], ['frozen chips', '500 g'], ['salt', ''], ['black pepper', '']],
  ['Cuire les frites.', 'Former 2 steaks, saler, poivrer, cuire 3 min par face, poser le cheddar à la fin.', 'Toaster les pains.', 'Monter : pain, sauce, salade, steak, tomate, oignon, cornichons, pain.']],
['pizza-maison', 'Pizza jambon-champignons', 'Italian', 'Pork', 30, 'simple,comfort', '🍕', 'Pizza', [
  ['pizza dough', '1'], ['passata', '150 ml'], ['mozzarella', '1'], ['ham', '3 slices'], ['mushrooms', '150 g'], ['oregano', '1 tsp'], ['olive oil', '1 tbsp']],
  ['Préchauffer le four à 230 °C.', 'Étaler la pâte, la couvrir de coulis.', 'Ajouter jambon, champignons émincés, mozzarella et origan.', 'Cuire 12 à 15 min.']],
['riz-cantonais', 'Riz cantonais', 'Chinese', 'Pork', 25, 'complete,simple', '🍚', 'Riz cantonais', [
  ['rice', '150 g'], ['eggs', '2'], ['ham', '3 slices'], ['frozen peas', '100 g'], ['onion', '1'], ['soy sauce', '2 tbsp'], ['vegetable oil', '1 tbsp']],
  ['Cuire le riz (l’idéal : la veille) et le laisser refroidir.', 'Faire une omelette fine, la couper en lanières.', 'Faire revenir l’oignon, ajouter le riz, les petits pois et le jambon en dés.', 'Ajouter l’omelette et la sauce soja, mélanger 3 min.']],
['crepes-jambon-fromage', 'Crêpes jambon-fromage', 'French', 'Pork', 40, 'simple,comfort', '🥞', 'en:Crêpe', [
  ['plain flour', '125 g'], ['eggs', '2'], ['milk', '250 ml'], ['butter', '20 g'], ['ham', '4 slices'], ['grated cheese', '80 g'], ['mixed salad', '1 bag'], ['salt', '']],
  ['Mélanger farine, œufs, sel, puis le lait petit à petit. Laisser reposer si possible.', 'Cuire les crêpes dans une poêle beurrée.', 'Garnir chaque crêpe de jambon et de fromage, la plier et la remettre 1 min dans la poêle.', 'Servir avec une salade.']],
['chou-fleur-gratin', 'Gratin de chou-fleur et jambon', 'Belgian', 'Pork', 45, 'complete,comfort,healthy', '🥦', 'en:Cauliflower cheese', [
  ['cauliflower', '1'], ['ham', '4 slices'], ['butter', '30 g'], ['plain flour', '30 g'], ['milk', '400 ml'], ['grated cheese', '80 g'], ['nutmeg', '1 pinch'], ['potatoes', '400 g'], ['salt', ''], ['black pepper', '']],
  ['Cuire le chou-fleur en bouquets 10 min et les pommes de terre 20 min.', 'Faire une béchamel avec beurre, farine, lait. Assaisonner.', 'Dans un plat : chou-fleur, jambon en morceaux, béchamel et fromage.', 'Gratiner 20 min à 200 °C. Servir avec les pommes de terre.']],
['poireaux-gratin', 'Poireaux au jambon gratinés', 'Belgian', 'Pork', 45, 'complete,comfort', '🥬', 'Gratin', [
  ['leeks', '4'], ['ham', '4 slices'], ['butter', '30 g'], ['plain flour', '30 g'], ['milk', '400 ml'], ['grated cheese', '80 g'], ['potatoes', '400 g'], ['salt', ''], ['black pepper', '']],
  ['Cuire les blancs de poireaux 15 min à l’eau salée, bien égoutter.', 'Les rouler dans le jambon, les mettre dans un plat.', 'Napper de béchamel et de fromage, gratiner 20 min à 200 °C.', 'Servir avec des pommes de terre.']],
['boulettes-tomate', 'Boulettes sauce tomate et purée', 'Belgian', 'Beef', 45, 'complete,comfort,simple', '🧆', 'en:Meatball', [
  ['mixed mince', '400 g'], ['eggs', '1'], ['breadcrumbs', '40 g'], ['onion', '1'], ['passata', '500 ml'], ['potatoes', '500 g'], ['milk', '100 ml'], ['butter', '30 g'], ['salt', ''], ['black pepper', '']],
  ['Mélanger haché, œuf, chapelure, sel, poivre. Former des boulettes.', 'Les faire dorer, ajouter l’oignon puis le coulis. Mijoter 20 min.', 'Faire une purée avec les pommes de terre, le lait et le beurre.', 'Servir.']],
['oeufs-epinards', 'Œufs, épinards à la crème et purée', 'Belgian', 'Vegetarian', 30, 'complete,healthy,simple', '🥚', 'Œuf dur', [
  ['eggs', '4'], ['spinach', '400 g'], ['creme fraiche', '2 tbsp'], ['potatoes', '500 g'], ['milk', '100 ml'], ['butter', '30 g'], ['nutmeg', '1 pinch'], ['salt', ''], ['black pepper', '']],
  ['Faire une purée avec pommes de terre, lait et beurre.', 'Faire tomber les épinards, ajouter la crème et la muscade.', 'Cuire les œufs 9 min (durs) ou 6 min (mollets).', 'Servir ensemble.']]
];

/* Photo par défaut si l'image ne charge pas : un dégradé + emoji */
const CLASSIC_IMG = {}; // rempli par classics-img.js

function buildClassics() {
  return CLASSICS_RAW.map(([id, name, area, cat, time, st, emoji, wiki, ings, steps]) => ({
    id: 'c-' + id, src: 'classic', name, nameFr: name, fr: true, cat, area, time, est: false, serv: 2,
    img: CLASSIC_IMG[id] || '', emoji, wiki, tags: 'classique', yt: '', link: '',
    styles: ['classic', ...st.split(',')],
    ings: ings.map(([n, m]) => ({ n, m })), instr: steps.join('\n')
  }));
}
