// More pasts, each with a memory that comes back during the story. Only ever add to the ends.
{
const PL = window.PL, mem = [
  'The light out here goes round like the one you grew up with. You catch yourself counting between the beats, as you did in bed. All\'s well, it says. All\'s well.',
  'You once told the truth at a dinner for two hundred. You remember the forks stopping. It was the first silence in years that you had enjoyed.',
  'You check the knot at your waist. There\'s no knot. Nine years, and your hand still goes there, like somebody patting a pocket for their keys.',
  'Something nearby hums, a hair under B. You find that you\'re humming it up to where it wants to be. It was always the small corrections that you loved.',
  'You used to sit by beds. It was hardly ever the medicine. You\'d say, "Tell me when it started," and then you\'d wait. It comes to you that you\'re doing it now.',
  'You can feel it in your fingers, that thing the cards do just before they turn. You promised. You put both hands in your pockets, and smile at nobody.',
  'It was a very fine marrow. You grew it, whatever they say, from the moment that you saw it. You look about for something that needs watering.',
  'The first house you were ever asked into had a clock, a cat, and a jar marked BUTTONS. You thought it was the greatest show you\'d ever seen. You still do.'];
mem.forEach((m, i) => { PL.ORIGINS[i][4] = m; });
PL.ORIGINS.push(
  ['Understudy', 'Eleven years in the wings. You know everybody\'s lines but your own.', 'grace', 'mirror', 'You used to stand in the dark and mouth it all along with them. It strikes you that nobody else has been cast as this one. You step a bit further out into the light.'],
  ['Clockmaker\'s youngest', 'You were raised on patience and very small screws.', 'hands', 'kit', 'Your father never mended a clock without first asking it what the matter was. You thought he was joking. You bend down now, and ask.'],
  ['Night baker', 'You made bread for people who never met you. They met the bread.', 'hands', 'honey', 'It\'s about four in the morning, somewhere. You always know. Somewhere somebody\'s opening an oven, and there\'s that gold smell, and a whole street asleep that has no idea.'],
  ['Failed poet', 'One slim volume. Your aunt bought both copies.', 'heart', 'tea', 'There\'s a word for this. You had it once. You threw it out of a poem for being too plain. You\'d give a good deal to have it back.'],
  ['Ferry child', 'Born between two banks, and at home on neither.', 'luck', 'coin', 'People used to tell you things on the ferry that they\'d never have said on land. Halfway over, they\'d start. You notice that you are, just now, about halfway over.'],
  ['Mapmaker\'s apprentice', 'You drew the sea-monsters. The coast was left to others.', 'wits', 'glasses', '"Never leave a blank," the old mapmaker told you. "Put a whale. Then somebody will go and look for the whale." You see now what you were being taught.'],
  ['Hospital clown', 'You have been funny in some very quiet rooms.', 'heart', 'harp', 'There was a boy who never laughed at anything you did. On the last day he fell off his chair, on purpose, to make you laugh. You think of him at the oddest times.'],
  ['Deep-sea postie', 'Rain, hail, or four miles of water. It got there.', 'nerve', 'lamp', 'You could tell the good news from the bad, by the weight, through the glove. You always carried both of them the same. You look at what you\'re holding, and hold it like that.'],
  ['Beekeeper, bereaved', 'You still tell the bees. They still seem to take it in.', 'heart', 'honey', 'You used to set out two cups. After a while you went on setting out two, but not from forgetting. It\'s not a sad thing. It is only a cup, being ready.'],
  ['Champion of a forgotten sport', 'You were the best there was. There were three of you.', 'nerve', 'rope', 'You remember the roar. It was nine people, and a dog. You\'ve been in front of bigger crowds since then, and never one that meant it so much.'],
  ['Librarian, reserve stacks', 'You know what is in the books nobody asks for.', 'wits', 'phrase', 'Once in a year, someone would come down all those stairs and ask for the very one. You\'d try to look calm. You look at this in just that way.'],
  ['Weather forecaster', 'Wrong for twenty years, and much loved.', 'luck', 'umbrella', '"Bright, with a chance of anything," you used to say. They\'d laugh. It\'s the only one that you ever got right, and it has gone on being right, every day since.'],
  ['Ex-ghost', 'It was a clerical error, and has been sorted out.', 'grace', 'blanket', 'You spent a while being walked through. You still can\'t get over it, being bumped into. Somebody\'s sleeve touches yours. You could thank them.'],
  ['Piano mover', 'You have carried more music up more stairs than anyone living.', 'hands', 'rope', 'The trick is to talk to it all the way up. "Nearly there, my darling. Mind the paint." You find that you\'re saying it now, under your breath, to yourself.'],
  ['Minor royalty, ninety-fourth in line', 'You were taught to wave, and not much else.', 'grace', 'umbrella', 'You were told as a child that you\'d never be needed. You remember how lightly you ran down the steps. It hasn\'t worn off yet.'],
  ['Gravedigger with a garden', 'You always put something in, as well.', 'heart', 'seeds', 'You\'d put a bulb in with every one, down by the feet, and never mentioned it. In spring people would stop at the gate. They\'d say, how odd. How lovely.'],
  ['Professional apologiser', 'Hired by the hour. You meant every one.', 'grace', 'phrase', 'The knack isn\'t in the words. You\'ve got to stop wanting to be let off. You\'ve said sorry for four hundred other people. You think of one of your own.'],
  ['Chess hustler, retired hurt', 'A child of six did it. You shook her hand.', 'wits', 'chess', 'She moved a pawn, that little girl, and she looked up at you so kindly. You saw that it had been over for some time. You\'ve been trying ever since to lose as well as she won.'],
  ['Shepherd of something', 'You never did see one clearly. You never lost one, either.', 'nerve', 'blanket', 'At dusk you would call, and wait, and something would come by you in the dark, warm, one after another, and you\'d count. You count now, from habit. Everyone is in.'],
  ['Last speaker of a small language', 'It has eleven words for "nearly".', 'wits', 'phrase', 'There\'s a word that your grandmother had, for how the air is when someone\'s just left the room. You say it out loud. It hasn\'t been said for years. It still works.'],
  ['Balloonist, one flight', 'You went up. You have never been able to describe it.', 'nerve', 'glasses', 'It wasn\'t the height. It was that you could hear, from up there, one dog, one bell, somebody laughing at a back door. It was all so small, and all so clear. It is like that now.'],
  ['Substitute teacher', 'You were given the ones that nobody could do anything with.', 'heart', 'chess', 'One of them set fire to your hat. He writes to you every winter. He\'s a fireman. You\'ve kept all of the letters, and the hat.'],
  ['Mirror polisher', 'You have seen everybody\'s face when they thought they were alone.', 'grace', 'mirror', 'They pull their stomachs in. They try a smile on. Then they let it go, and there\'s a person. You\'ve never been able to dislike anybody since.'],
  ['Foundling, left with a note', 'The note said: "Good luck. Likes soup."', 'luck', 'tea', 'You\'ve still got the note. You used to wonder who could leave you. These days you wonder who it was that stood there, with a pencil, and took the trouble to put down the soup.']
);
const more = { hero: 'Hester Lamb,Dov Ambrose,Tansy Okoro,Felix Underhill,Noor Vance,Augustin Pell,Birdie Marchetti,Idris Fane,Olwen Sharp,Kit Navarro,Soledad Crewe,Barnaby Sun', comp: 'Pudding,Lantern,Small Beer,Otherwise,Fig,Colonel,Nearly,Humbug,Turnip,Perhaps,Mothwing,Gravy', ship: 'Good Intentions,Soup of the Day,Benefit of the Doubt,Long Way Round,Aunt Agatha,Nothing Ventured,Slightly Foxed,Open Window,Second Thoughts,Pleasant Surprise,Home by Teatime,What Harm' };
for (const k in more) PL.NAMES[k].push(...more[k].split(','));
}
