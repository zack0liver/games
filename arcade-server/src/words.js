// Kid-friendly, easy-to-spell words for secret keys ("maple-rocket-tiger")
// and invite codes. Three words from this list give roughly 300^3 = 27
// million combinations; together with the sign-in guessing limits that is
// far more than anyone can try.
export const KEY_WORDS = `
acorn alpaca amber anchor apple apron arrow aspen atlas autumn bacon badger
bagel bamboo banana banjo barn basil beach beacon beagle bean bear beaver
berry bison blossom blue bongo breeze brick bridge brook bubble bucket buddy
bugle bunny burrito butter cabin cactus camel camp candle canoe canyon cape
carrot castle cedar cereal cheetah cherry chess chili cinnamon circus citrus
clover cloud coconut comet compass cookie copper coral corn cosmic cotton
cougar cowboy coyote crab crayon cricket crystal cupcake daisy dancer dash
delta desert diamond dingo dino dolphin donut dragon dream drum duck dune
eagle echo eclipse elf elk ember emerald falcon fern fiddle fig finch fire
flame flute fog forest fossil fox frost fudge galaxy garden gecko gem giant
ginger giraffe glacier glow goat gold goose grape gravy guitar gull hammock
harbor hawk hazel hedge helmet hero hippo honey hoop horizon iceberg igloo
iris island ivy jade jaguar jam jazz jelly jet jewel jungle kayak kettle
kiwi koala lagoon lake lantern lava lemon leopard lilac lime lion lizard
llama lobster lotus lunar lynx magic mango maple marble marsh meadow melon
meteor mint mitten moose moss mountain muffin nacho nebula nectar nest
noodle nova oak oasis ocean octopus olive onyx orange orbit orchid otter
owl paddle panda panther papaya parrot peach peanut pearl pebble pecan
pelican penguin pepper pickle pilot pine pirate pixel pizza planet plum
polar pony poppy potato pretzel puffin pumpkin puppy puzzle quartz quest
quill rabbit raccoon radar rain rainbow raven reef rhino ribbon river robin
robot rocket rodeo rose ruby saddle safari sage salmon sandal sapphire
saturn scooter seal shark shell sherpa silver skate sky sled sloth snow
sock solar sparrow spark spruce squid star stone storm sugar summit sun
surf swan taco tango thunder tiger timber toast tomato topaz torch tornado
toucan trail tulip tuna turbo turtle tuxedo unicorn valley velvet violet
volcano waffle walnut walrus wave whale willow wizard wolf wombat yak yeti
yoyo zebra zigzag zinnia
`.trim().split(/\s+/);

// "Give me ideas" names: Adjective + Animal, e.g. TurboOtter.
export const NAME_ADJECTIVES = `Turbo Pixel Cosmic Rocket Neon Super Mega Speedy Lucky Mighty Sneaky Fuzzy
Jolly Brave Swift Sunny Stormy Frosty Blazing Bouncy Zippy Laser Galaxy Thunder Shadow Golden Silver
Crystal Electric Atomic Ninja Captain Jumbo Tiny Funky Groovy Wild Happy Clever Daring`.trim().split(/\s+/);
export const NAME_ANIMALS = `Otter Falcon Fox Panda Tiger Shark Gecko Koala Llama Moose Penguin Rhino
Turtle Walrus Yeti Dragon Badger Beaver Bison Cheetah Dolphin Eagle Hawk Hippo Jaguar Lemur Lynx Narwhal
Octopus Owl Parrot Puffin Raccoon Sloth Squid Toucan Wombat Zebra Bunny Comet`.trim().split(/\s+/);
