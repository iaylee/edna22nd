(function () {
  var data = window.BIRTHDAY;
  var envelope = document.getElementById("envelope");
  var stage = document.getElementById("letter-stage");
  var letter = document.getElementById("letter");
  var tab = document.getElementById("letter-tab");
  var seal = document.getElementById("envelope-seal");
  var closeLetter = document.getElementById("letter-close");
  var letterScroll = document.getElementById("letter-scroll");
  var hint = document.getElementById("hint");
  var panel = document.getElementById("panel");
  var panelTitle = document.getElementById("panel-title");
  var panelBody = document.getElementById("panel-body");
  var panelClose = document.getElementById("panel-close");
  var bubbleField = document.getElementById("bubble-field");

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Optional winter mode: gentle snowfall plus a festive scene at the bottom.
  var winterToggle = document.getElementById("winter-toggle");
  var snowLayer = document.getElementById("snow-layer");
  var snowTimer = null;
  var reducedSnowMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  function makeSnowflake() {
    if (!snowLayer || !document.body.classList.contains("winter-mode")) return;
    var flake = document.createElement("span");
    flake.className = "snowflake";
    flake.textContent = Math.random() > 0.35 ? "❄" : "✦";
    flake.style.left = (Math.random() * 100) + "vw";
    flake.style.fontSize = (15 + Math.random() * 18) + "px";
    flake.style.setProperty("--snow-drift", ((Math.random() * 150) - 75) + "px");
    var duration = 6 + Math.random() * 8;
    flake.style.animationDuration = duration + "s";
    snowLayer.append(flake);
    window.setTimeout(function () {
      if (flake.parentNode) flake.parentNode.removeChild(flake);
    }, duration * 1000 + 300);
  }

  function startSnow() {
    if (!snowLayer || reducedSnowMotion) return;
    for (var i = 0; i < 36; i++) window.setTimeout(makeSnowflake, i * 140);
    snowTimer = window.setInterval(makeSnowflake, 170);
  }

  function stopSnow() {
    window.clearInterval(snowTimer);
    snowTimer = null;
    if (snowLayer) snowLayer.replaceChildren();
  }

  if (winterToggle) {
    winterToggle.addEventListener("click", function () {
      var enabled = !document.body.classList.contains("winter-mode");
      document.body.classList.toggle("winter-mode", enabled);
      winterToggle.setAttribute("aria-pressed", String(enabled));
      winterToggle.textContent = enabled ? "☃ stop the snow ☃" : "❄ make it snow ❄";
      if (enabled) startSnow();
      else stopSnow();
    });
  }

  var DRAG_THRESHOLD = 76;
  var LETTER_RETURN_MS = reduceMotion ? 0 : 760;
  var FLAP_CLOSE_MS = reduceMotion ? 0 : 620;
  var drag = null;
  var suppressTabClick = false;
  var returnTimer = null;

  let count = 0;

  function incrementCount() {
    count++;
    document.getElementById("count").textContent = count;
  }

  var titles = {
    encouragement: "Encouragement",
    jokes: "Dad jokes",
    memories: "Animal facts",
  };
  var lastIndex = { encouragement: -1, jokes: -1, memories: -1 };

  var animalFacts = [
    { animal: "Octopus", fact: "An octopus has three hearts, and two of them pump blood to the gills." },
    { animal: "Octopus", fact: "Octopus blood is blue because it uses a copper-based protein called hemocyanin." },
    { animal: "Octopus", fact: "An octopus can squeeze through surprisingly tiny gaps because it has no bones." },
    { animal: "Octopus", fact: "Most of an octopus's neurons are in its arms, which can sense and explore independently." },
    { animal: "Dolphin", fact: "Dolphins use signature whistles that function a little like individual names." },
    { animal: "Dolphin", fact: "A dolphin sleeps with one half of its brain at a time, helping it keep surfacing to breathe." },
    { animal: "Dolphin", fact: "Dolphins use echolocation clicks to help locate objects underwater." },
    { animal: "Elephant", fact: "Elephants can recognize themselves in mirrors, a rare ability in the animal world." },
    { animal: "Elephant", fact: "An elephant's trunk contains tens of thousands of muscle units." },
    { animal: "Elephant", fact: "Elephants communicate with low-frequency rumbles that can travel long distances." },
    { animal: "Elephant", fact: "Elephants can use their trunks to pick up tiny objects as well as heavy branches." },
    { animal: "Giraffe", fact: "A giraffe has the same number of neck vertebrae as a human: seven." },
    { animal: "Giraffe", fact: "A giraffe's tongue can be around 45 centimetres long." },
    { animal: "Giraffe", fact: "Giraffes have spotted coat patterns that are unique to each individual." },
    { animal: "Penguin", fact: "Emperor penguins huddle together to conserve warmth during Antarctic winters." },
    { animal: "Penguin", fact: "Penguins have dense, waterproof feathers that help keep them warm in icy water." },
    { animal: "Penguin", fact: "Some penguin species offer pebbles during courtship and nest-building." },
    { animal: "Penguin", fact: "A penguin's dark back helps camouflage it from predators looking down from above." },
    { animal: "Sloth", fact: "Sloths have very slow metabolisms and can take a long time to digest a meal." },
    { animal: "Sloth", fact: "Some sloths grow algae in their fur, which can help them blend into leafy surroundings." },
    { animal: "Sloth", fact: "A sloth's fur grows in the opposite direction from most mammals because it hangs upside down." },
    { animal: "Sloth", fact: "Sloths are surprisingly good swimmers." },
    { animal: "Hummingbird", fact: "Hummingbirds can fly backwards, unlike most birds." },
    { animal: "Hummingbird", fact: "A hummingbird's wings can beat dozens of times per second." },
    { animal: "Hummingbird", fact: "Some hummingbirds enter a torpor state at night to save energy." },
    { animal: "Hummingbird", fact: "Hummingbirds have excellent colour vision and are attracted to bright flowers." },
    { animal: "Wombat", fact: "Wombats produce cube-shaped poop, which helps keep it from rolling away when marking territory." },
    { animal: "Wombat", fact: "A wombat's pouch faces backwards, helping keep dirt out while it digs." },
    { animal: "Wombat", fact: "Wombats dig extensive burrow systems with their strong claws." },
    { animal: "Koala", fact: "Koalas have fingerprints that are remarkably similar in pattern to human fingerprints." },
    { animal: "Koala", fact: "Koalas eat eucalyptus leaves, which provide relatively little energy." },
    { animal: "Koala", fact: "A koala's nose is highly developed and helps it choose suitable leaves." },
    { animal: "Kangaroo", fact: "Kangaroos use their large tails for balance and support when moving slowly." },
    { animal: "Kangaroo", fact: "A baby kangaroo is called a joey." },
    { animal: "Kangaroo", fact: "Female kangaroos can pause the development of an embryo until conditions are favourable." },
    { animal: "Platypus", fact: "The platypus is a mammal that lays eggs." },
    { animal: "Platypus", fact: "A platypus can detect electrical signals from prey using sensors in its bill." },
    { animal: "Platypus", fact: "Male platypuses have venomous spurs on their hind legs." },
    { animal: "Bat", fact: "Bats are the only mammals capable of sustained powered flight." },
    { animal: "Bat", fact: "Many bats use echolocation to navigate and find insects in the dark." },
    { animal: "Bat", fact: "Some bats pollinate flowers and disperse seeds, making them important ecosystem helpers." },
    { animal: "Fox", fact: "A red fox can hear small animals moving beneath snow." },
    { animal: "Fox", fact: "Foxes use their tails for balance and as a warm wrap in cold weather." },
    { animal: "Arctic fox", fact: "An Arctic fox's coat changes colour seasonally in many populations." },
    { animal: "Arctic fox", fact: "Arctic foxes have furry footpads that help insulate them from the cold." },
    { animal: "Red panda", fact: "Red pandas use their bushy tails as blankets in cold weather." },
    { animal: "Red panda", fact: "A red panda has a false thumb that helps it grip bamboo." },
    { animal: "Tiger", fact: "A tiger's stripes are unique, much like human fingerprints." },
    { animal: "Tiger", fact: "A tiger's striped pattern also appears on its skin beneath the fur." },
    { animal: "Tiger", fact: "Tigers are strong swimmers and often enjoy cooling off in water." },
    { animal: "Lion", fact: "A lion's roar can be heard from several kilometres away in suitable conditions." },
    { animal: "Lion", fact: "Female lions usually do most of the cooperative hunting for a pride." },
    { animal: "Cheetah", fact: "Cheetahs use their long tails like rudders to help steer during fast turns." },
    { animal: "Cheetah", fact: "A cheetah's distinctive black tear marks may help reduce glare from sunlight." },
    { animal: "Snow leopard", fact: "A snow leopard's long, thick tail helps with balance and can wrap around its body for warmth." },
    { animal: "Snow leopard", fact: "Snow leopards have especially wide paws that act like natural snowshoes." },
    { animal: "Panda", fact: "Giant pandas have a wrist bone adapted to work like an extra thumb when holding bamboo." },
    { animal: "Panda", fact: "Giant pandas spend many hours each day eating bamboo." },
    { animal: "Panda", fact: "A newborn giant panda is tiny compared with its mother." },
    { animal: "Killer whale", fact: "Orcas live in family groups and can have distinct group-specific calls." },
    { animal: "Killer whale", fact: "Orcas are actually the largest members of the dolphin family." },
    { animal: "Sea otter", fact: "Sea otters have the densest fur of any mammal, helping them stay warm in cold water." },
    { animal: "Sea otter", fact: "Sea otters sometimes use rocks as tools to open shellfish." },
    { animal: "Sea otter", fact: "Sea otters may wrap themselves in kelp to avoid drifting while resting." },
    { animal: "Narwhal", fact: "A narwhal's long tusk is an enlarged tooth with sensory capabilities." },
    { animal: "Narwhal", fact: "Narwhals are sometimes nicknamed the unicorns of the sea." },
    { animal: "Shark", fact: "Sharks have been around for hundreds of millions of years, long before trees appeared." },
    { animal: "Shark", fact: "Some shark species must keep swimming to move water over their gills, while others can rest." },
    { animal: "Whale shark", fact: "The whale shark is the largest living fish, but it mainly eats tiny plankton and small animals." },
    { animal: "Whale", fact: "Humpback whales create complex songs, especially during breeding seasons." },
    { animal: "Whale", fact: "Blue whales are the largest animals known to have ever lived." },
    { animal: "Sea turtle", fact: "Sea turtles use Earth's magnetic field as one clue to navigate across the ocean." },
    { animal: "Sea turtle", fact: "A sea turtle's shell is part of its skeleton and cannot be removed." },
    { animal: "Clownfish", fact: "Clownfish live among sea anemones and have a protective mucus coating." },
    { animal: "Clownfish", fact: "Clownfish groups have a size-based hierarchy, with the largest fish usually the female." },
    { animal: "Seahorse", fact: "Male seahorses carry developing young in a brood pouch." },
    { animal: "Seahorse", fact: "Seahorses swim upright and use tiny fins to move through the water." },
    { animal: "Jellyfish", fact: "Jellyfish have no brain, heart, or bones." },
    { animal: "Jellyfish", fact: "Some jellyfish can detect light despite having no centralized brain." },
    { animal: "Starfish", fact: "A sea star can regenerate lost arms, and some species can regrow much of the body." },
    { animal: "Starfish", fact: "Sea stars move using hundreds of tiny tube feet." },
    { animal: "Crab", fact: "Some crabs communicate by waving or drumming their claws." },
    { animal: "Mantis shrimp", fact: "Mantis shrimp have unusually complex eyes that detect types of light humans cannot see." },
    { animal: "Mantis shrimp", fact: "A mantis shrimp's strike is so fast it can create tiny bubbles that collapse with a flash of heat." },
    { animal: "Bee", fact: "Honeybees communicate the direction and distance of food with a waggle dance." },
    { animal: "Bee", fact: "A honeybee visits many flowers and helps pollinate crops and wild plants." },
    { animal: "Bee", fact: "Bees can learn to recognize patterns and colours." },
    { animal: "Butterfly", fact: "Butterflies taste with sensors on their feet." },
    { animal: "Butterfly", fact: "A butterfly's wings are covered in tiny scales." },
    { animal: "Monarch butterfly", fact: "Some monarch butterflies migrate thousands of kilometres between Canada, the United States, and Mexico." },
    { animal: "Ant", fact: "Ants can carry objects many times heavier than their own body weight." },
    { animal: "Ant", fact: "Some ant species farm fungi for food." },
    { animal: "Ant", fact: "An ant colony can function like a superorganism, with different workers taking on different jobs." },
    { animal: "Spider", fact: "Spiders use silk for more than webs, including egg sacs, safety lines, and shelter." },
    { animal: "Jumping spider", fact: "Jumping spiders have excellent vision and can judge distances before leaping." },
    { animal: "Dragonfly", fact: "Dragonflies can fly in multiple directions, including backwards." },
    { animal: "Dragonfly", fact: "A dragonfly can catch prey while flying." },
    { animal: "Snail", fact: "Many land snails have thousands of tiny teeth arranged on a ribbon-like structure called a radula." },
    { animal: "Snail", fact: "A snail's shell grows with it and is part of its body." },
    { animal: "Frog", fact: "Many frogs absorb water through their skin rather than drinking with their mouths." },
    { animal: "Wood frog", fact: "Wood frogs can survive being partially frozen during winter and thaw when temperatures rise." },
    { animal: "Axolotl", fact: "Axolotls can regrow limbs and repair parts of their spinal cord and other tissues." },
    { animal: "Axolotl", fact: "Axolotls usually keep their feathery external gills into adulthood." },
    { animal: "Chameleon", fact: "A chameleon's eyes can move independently, giving it a wide field of view." },
    { animal: "Chameleon", fact: "Chameleons change colour for communication and temperature regulation, not just camouflage." },
    { animal: "Gecko", fact: "Many geckos climb smooth surfaces using microscopic structures on their toe pads." },
    { animal: "Crocodile", fact: "Crocodiles can replace many of their teeth throughout their lives." },
    { animal: "Crocodile", fact: "Crocodiles swallow stones called gastroliths, which may help with buoyancy and digestion." },
    { animal: "Tortoise", fact: "Some giant tortoises can live for well over a century." },
    { animal: "Tortoise", fact: "Tortoises can sense vibrations through the ground." },
    { animal: "Owl", fact: "Owls can rotate their heads far around because of special adaptations in their neck and blood vessels." },
    { animal: "Owl", fact: "Many owls have asymmetrical ears that help pinpoint where sounds come from." },
    { animal: "Crow", fact: "Crows can recognize human faces and remember people who have threatened them." },
    { animal: "Crow", fact: "Some crows make and use tools to reach food." },
    { animal: "Raven", fact: "Ravens are playful and have been observed sliding down snowy slopes." },
    { animal: "Parrot", fact: "Some parrots can learn to imitate a wide range of sounds, including human speech." },
    { animal: "Parrot", fact: "Many parrots use their feet to hold food while eating." },
    { animal: "Flamingo", fact: "Flamingos get their pink colour from pigments in the food they eat." },
    { animal: "Flamingo", fact: "Flamingos often stand on one leg, which may help conserve body heat." },
    { animal: "Peacock", fact: "A peacock's colourful tail feathers have eye-like patterns used in courtship displays." },
    { animal: "Ostrich", fact: "An ostrich is the world's largest living bird." },
    { animal: "Ostrich", fact: "Ostriches have powerful legs and can run at high speeds." },
    { animal: "Kiwi", fact: "Kiwi birds have nostrils near the tip of their beaks, helping them sniff out food." },
    { animal: "Kiwi", fact: "Kiwi eggs are exceptionally large relative to the size of the adult bird." },
    { animal: "Polar bear", fact: "Polar bear fur is translucent, while the skin underneath is black." },
    { animal: "Polar bear", fact: "Polar bears have large, furry paws that help them swim and walk on ice." },
    { animal: "Hedgehog", fact: "A hedgehog's spines are modified hairs made of keratin." },
    { animal: "Hedgehog", fact: "When threatened, a hedgehog curls into a ball to protect its softer underside." },
    { animal: "Meerkat", fact: "Meerkats take turns acting as sentries while the group forages." },
    { animal: "Meerkat", fact: "Meerkats live in cooperative groups and help care for one another's young." },
    { animal: "Capybara", fact: "Capybaras are the world's largest living rodents." },
    { animal: "Capybara", fact: "Capybaras are excellent swimmers and have partially webbed feet." },
    { animal: "Beaver", fact: "Beavers build dams that create wetlands used by many other species." },
    { animal: "Beaver", fact: "A beaver's front teeth keep growing, so gnawing helps wear them down." },
    { animal: "Squirrel", fact: "Squirrels plant many trees accidentally by forgetting where they buried some seeds." },
    { animal: "Chimpanzee", fact: "Chimpanzees use tools, including sticks to collect insects." },
    { animal: "Chimpanzee", fact: "Chimpanzees share a large proportion of their DNA with humans." },
    { animal: "Gorilla", fact: "Gorillas have unique nose prints that researchers can use to tell individuals apart." },
    { animal: "Orangutan", fact: "Orangutans are skilled climbers and spend much of their lives in trees." },
    { animal: "Orangutan", fact: "Orangutans can use leaves as makeshift umbrellas or gloves." },
    { animal: "Horse", fact: "Horses can sleep standing up thanks to a special locking system in their legs." },
    { animal: "Horse", fact: "Horses have a nearly 360-degree field of vision." },
    { animal: "Cow", fact: "Cows form social bonds and can show preferences for particular companions." },
    { animal: "Goat", fact: "Goats have rectangular pupils that provide a wide field of vision." },
    { animal: "Pig", fact: "Pigs are highly social and can learn to respond to their names." },
    { animal: "Dog", fact: "Dogs have an extraordinary sense of smell, far more sensitive than humans'." },
    { animal: "Dog", fact: "A dog's nose print is unique, much like a human fingerprint." },
    { animal: "Cat", fact: "Cats use their whiskers to sense nearby objects and judge whether spaces are narrow." },
    { animal: "Cat", fact: "A cat's purr can happen during contentment, but also in stressful situations." },
    { animal: "Rabbit", fact: "A rabbit's teeth grow continuously throughout its life." },
    { animal: "Rabbit", fact: "Rabbits can see much of the area around them without turning their heads." },
    { animal: "Duck", fact: "Many ducklings can recognize and follow the first moving object they see, a process called imprinting." },
    { animal: "Duck", fact: "Ducks have waterproof feathers thanks to oil spread during preening." },
    { animal: "Chicken", fact: "Chickens can recognize dozens of individual faces, including human faces." },
    { animal: "Chicken", fact: "A mother hen communicates with her chicks before they hatch." },
    { animal: "Llama", fact: "Llamas communicate with one another through humming sounds." },
    { animal: "Alpaca", fact: "Alpacas have soft fleece and padded feet that are gentle on the ground." },
    { animal: "Armadillo", fact: "Nine-banded armadillos often give birth to identical quadruplets." },
    { animal: "Pangolin", fact: "Pangolins are the only mammals covered in large protective keratin scales." },
    { animal: "Pangolin", fact: "A pangolin's long sticky tongue helps it collect ants and termites." },
    { animal: "Anteater", fact: "A giant anteater can eat tens of thousands of ants and termites in a day." },
    { animal: "Porcupine", fact: "Porcupine quills have tiny barbs that can make them difficult to remove." },
    { animal: "Badger", fact: "Badgers have strong claws built for digging underground burrows." },
    { animal: "Hyena", fact: "Spotted hyenas live in complex social groups led by females." },
    { animal: "Camel", fact: "Camels store fat in their humps; the humps are not filled with water." },
    { animal: "Camel", fact: "A camel can close its nostrils to help keep out blowing sand." },
    { animal: "Dromedary camel", fact: "Dromedary camels have one hump, while Bactrian camels have two." },
    { animal: "Bison", fact: "Bison can use their large heads to sweep snow aside while searching for grass." },
    { animal: "Moose", fact: "Moose are strong swimmers and can dive underwater to feed on aquatic plants." },
    { animal: "Reindeer", fact: "Reindeer are the only deer species in which both males and females commonly grow antlers." },
    { animal: "Zebra", fact: "A zebra's stripe pattern is unique to each individual." },
    { animal: "Hippopotamus", fact: "Hippos secrete a reddish oily fluid that helps protect their skin from sun and germs." },
    { animal: "Rhinoceros", fact: "A rhino's horn is made mostly of keratin, the same material as human hair and nails." },
    { animal: "Okapi", fact: "The okapi is related to the giraffe, despite its zebra-like leg stripes." },
    { animal: "Lemur", fact: "Many lemurs are found only on the island of Madagascar." },
    { animal: "Ring-tailed lemur", fact: "Ring-tailed lemurs use scent glands to communicate with one another." },
    { animal: "Pufferfish", fact: "Some pufferfish inflate by taking water into their bodies when threatened." },
    { animal: "Pufferfish", fact: "Many pufferfish contain tetrodotoxin, a powerful toxin that makes them dangerous to eat." },
    { animal: "Flying fish", fact: "Flying fish glide above the water using enlarged, wing-like fins." },
    { animal: "Electric eel", fact: "Electric eels can produce powerful electric discharges to stun prey and defend themselves." },
    { animal: "Mudskipper", fact: "Mudskippers can move on land and breathe through their moist skin and mouth lining." },
    { animal: "Archerfish", fact: "Archerfish shoot jets of water to knock insects off branches into the water." },
    { animal: "Leaf-tailed gecko", fact: "Some leaf-tailed geckos look remarkably like dead leaves, helping them hide." },
    { animal: "Fennec fox", fact: "Fennec foxes have huge ears that help release heat and detect prey underground." },
    { animal: "Pika", fact: "Pikas collect and dry plants into haypiles to store food for winter." },
    { animal: "Albatross", fact: "Wandering albatrosses have enormous wingspans and can glide for long distances with little effort." },
    { animal: "Swift", fact: "Common swifts can spend months in the air while feeding, sleeping, and travelling." },
    { animal: "Puffin", fact: "Puffins can carry several small fish crosswise in their beaks at once." },
    { animal: "Kingfisher", fact: "Some kingfishers dive into water to catch fish with their long, pointed bills." },
    { animal: "Secretary bird", fact: "Secretary birds hunt on foot and use powerful kicks to subdue prey." },
    { animal: "Cassowary", fact: "Cassowaries have a helmet-like casque on their heads, whose exact function is still debated." },
    { animal: "Emu", fact: "Emus cannot fly, but their long legs help them run quickly." },
    { animal: "Lyrebird", fact: "Lyrebirds can imitate many sounds, including other birds and some human-made noises." },
    { animal: "Bowerbird", fact: "Male bowerbirds build and decorate structures to attract mates." },
    { animal: "Pigeon", fact: "Pigeons can learn to distinguish many visual patterns and can navigate over long distances." },
    { animal: "Turkey", fact: "Turkeys have excellent colour vision and a wide field of view." },
    { animal: "Salamander", fact: "Some salamanders can regrow lost limbs." },
    { animal: "Newt", fact: "Many newts spend part of their lives in water and part on land." },
    { animal: "Tarantula", fact: "Some tarantulas use tiny hairs on their bodies as a defence." },
    { animal: "Firefly", fact: "Fireflies produce light through a chemical reaction called bioluminescence." },
    { animal: "Glow-worm", fact: "Glow-worms use bioluminescence to attract prey or mates, depending on the species." },
    { animal: "Cicada", fact: "Some cicadas spend years underground before emerging as adults." },
    { animal: "Leafcutter ant", fact: "Leafcutter ants carry leaf pieces to grow a fungus that they eat." },
    { animal: "Termite", fact: "Termites help recycle dead wood and plant material in many ecosystems." },
    { animal: "Lobster", fact: "Lobsters taste and smell using sensors on their legs and feet." },
    { animal: "Shrimp", fact: "Some shrimp species have a specialised claw that snaps shut to create a powerful shockwave." },
    { animal: "Cuttlefish", fact: "Cuttlefish can rapidly change their skin colour and pattern to communicate and camouflage." },
    { animal: "Squid", fact: "Some squid use light-producing organs to help camouflage themselves in the deep sea." },
    { animal: "Nautilus", fact: "A nautilus has a chambered shell that helps it control buoyancy." },
    { animal: "Coral", fact: "Corals are animals that often live in partnership with tiny photosynthetic algae." },
    { animal: "Sea cucumber", fact: "Sea cucumbers help recycle nutrients by processing seafloor sediment." },
    { animal: "Horseshoe crab", fact: "Horseshoe crabs are more closely related to spiders than to true crabs." },
    { animal: "Echidna", fact: "Echidnas are egg-laying mammals, like the platypus." },
    { animal: "Dugong", fact: "Dugongs are marine mammals that graze on seagrass." },
    { animal: "Manatee", fact: "Manatees are sometimes called sea cows because they graze on aquatic plants." },
    { animal: "Mole", fact: "A star-nosed mole has a ring of 22 fleshy tentacles around its nose to sense its surroundings." },
    { animal: "Mole", fact: "Moles can dig tunnels quickly with their powerful front limbs." },
    { animal: "Ferret", fact: "Ferrets can sleep for many hours a day and are naturally curious explorers." },
    { animal: "Skunk", fact: "Skunks give warning signals before spraying, such as stamping their feet." },
    { animal: "Raccoon", fact: "Raccoons have very sensitive front paws that help them explore objects by touch." },
    { animal: "Opossum", fact: "Opossums are North America's only native marsupials." },
    { animal: "Marmot", fact: "Marmots hibernate for long periods during cold seasons." },
    { animal: "Prairie dog", fact: "Prairie dogs use different alarm calls for different kinds of danger." },
    { animal: "Yak", fact: "Yaks have thick coats that help them survive in cold, high-altitude environments." },
    { animal: "Musk ox", fact: "Musk oxen form defensive circles around their young when threatened." },
    { animal: "Ibex", fact: "Ibex are sure-footed climbers that can navigate steep rocky slopes." },
    { animal: "Chinchilla", fact: "Chinchillas have incredibly dense fur, with many hairs growing from each follicle." },
    { animal: "Degu", fact: "Degus are social rodents that communicate with a variety of vocal sounds." },
    { animal: "Sugar glider", fact: "Sugar gliders have a skin membrane that lets them glide between trees." },
    { animal: "Flying squirrel", fact: "Flying squirrels glide using a membrane stretching between their limbs." },
    { animal: "Tapir", fact: "A tapir's flexible snout helps it grab leaves and fruit." },
    { animal: "Sloth bear", fact: "Sloth bears have long lower lips and tongues adapted for sucking up insects." },
    { animal: "Mongoose", fact: "Some mongoose species can resist certain snake venoms, but they are not immune to all venom." },
    { animal: "Secretarybird", fact: "Secretarybirds have long legs and hunt snakes and other small animals on open ground." },
    { animal: "Kookaburra", fact: "Kookaburras are known for calls that sound like loud, rolling laughter." },
    { animal: "Toucan", fact: "A toucan's large bill is lightweight and helps it regulate body heat." },
    { animal: "Swan", fact: "Some swans form long-term pair bonds and share care of their cygnets." },
    { animal: "Goose", fact: "Geese often fly in V formations, which can help reduce the effort of flying." },
    { animal: "Heron", fact: "Herons can stand very still for long periods while waiting to catch fish." },
    { animal: "Pelican", fact: "A pelican's bill pouch helps it scoop up fish and drain away water." },
    { animal: "Spoonbill", fact: "A spoonbill sweeps its distinctive spoon-shaped bill through shallow water to find prey." },
    { animal: "Woodpecker", fact: "A woodpecker's tongue can be very long and helps retrieve insects from crevices." },
    { animal: "Nuthatch", fact: "Nuthatches can walk headfirst down tree trunks." },
    { animal: "Robin", fact: "Some robins use Earth's magnetic field as one aid to navigation." },
    { animal: "Alpaca", fact: "Alpacas communicate with body posture, ear position, and soft humming sounds." },
    { animal: "Dhole", fact: "Dholes are wild dogs that hunt cooperatively in packs." },
    { animal: "Serval", fact: "A serval has long legs and large ears that help it locate rodents in tall grass." },
    { animal: "Caracal", fact: "Caracals can leap high into the air to catch birds." },
    { animal: "Ocelot", fact: "Ocelots have beautifully patterned coats, and each animal's markings are distinctive." },
    { animal: "Jaguar", fact: "Jaguars are powerful swimmers and often hunt near water." },
    { animal: "Leopard", fact: "Leopards are strong climbers and may haul prey into trees." },
    { animal: "Lynx", fact: "A lynx's large, furry paws help it travel over snow." },
    { animal: "Bobcat", fact: "Bobcats are adaptable hunters found in a wide range of habitats." },
    { animal: "Pallas's cat", fact: "Pallas's cats have dense fur and a flattened face that help them cope with cold, rocky habitats." },
    { animal: "Binturong", fact: "Binturongs have a prehensile tail that can help them grip branches." },
    { animal: "Quokka", fact: "Quokkas are small marsupials native to parts of Australia." },
    { animal: "Numbat", fact: "Numbats are specialised termite eaters and are active during the day." },
    { animal: "Bilby", fact: "Bilbies have large ears that help them hear and release heat." },
    { animal: "Tasmanian devil", fact: "Tasmanian devils have one of the strongest bites relative to body size among mammals." },
    { animal: "Dingo", fact: "Dingoes are Australia's wild canids and can live alone or in social groups." },
    { animal: "Wallaby", fact: "Wallabies are smaller relatives of kangaroos." },
    { animal: "Wallaroo", fact: "Wallaroos are adapted to rocky habitats and are intermediate in size between many wallabies and kangaroos." },
    { animal: "Macaque", fact: "Some macaques wash food or use water to clean it before eating." },
    { animal: "Proboscis monkey", fact: "Male proboscis monkeys are known for their large, distinctive noses." },
    { animal: "Gibbon", fact: "Gibbons swing through trees using long arms in a movement called brachiation." },
    { animal: "Bonobo", fact: "Bonobos live in female-led social groups and often use cooperation to resolve tension." },
    { animal: "Mandrill", fact: "Mandrills have colourful faces that become more vivid in dominant males." },
    { animal: "Tarsier", fact: "Tarsiers have enormous eyes relative to their body size." },
    { animal: "Slow loris", fact: "Slow lorises are the only venomous primates; their bite can deliver a toxin." },
    { animal: "Bottlenose dolphin", fact: "Bottlenose dolphins can learn to understand gestures and solve cooperative tasks." },
    { animal: "Beluga", fact: "Beluga whales are nicknamed sea canaries because of their varied vocal sounds." },
    { animal: "Greenland shark", fact: "Greenland sharks are among the longest-lived vertebrates known." },
    { animal: "Mola mola", fact: "The ocean sunfish can grow to enormous sizes and often basks near the surface." },
    { animal: "Goblin shark", fact: "Goblin sharks have a long, flattened snout and jaws that can extend forward." },
    { animal: "Frogfish", fact: "Frogfish use a lure-like fin spine to attract prey close to their mouths." },
    { animal: "Anglerfish", fact: "Some deep-sea anglerfish use a glowing lure to attract prey in darkness." },
    { animal: "Clown triggerfish", fact: "Triggerfish can lock a dorsal spine upright as a defence." },
    { animal: "Parrotfish", fact: "Parrotfish scrape algae from coral with beak-like teeth and produce much of some tropical beaches' sand." },
    { animal: "Cleaner wrasse", fact: "Cleaner wrasse remove parasites and dead tissue from other fish at special cleaning stations." },
    { animal: "Manta ray", fact: "Manta rays have the largest brain-to-body ratio of any fish." },
    { animal: "Stingray", fact: "Many stingrays have electroreceptors that help them detect prey hidden in sand." },
    { animal: "Sawfish", fact: "A sawfish's long toothed snout helps it sense and capture prey." },
    { animal: "Sea lion", fact: "Sea lions can rotate their hind flippers forward to help them walk on land." },
    { animal: "Walrus", fact: "A walrus uses its sensitive whiskers to find shellfish on the seafloor." },
    { animal: "Harbor seal", fact: "Harbor seals can slow their heart rate during dives to conserve oxygen." },
    { animal: "Elephant seal", fact: "Elephant seals can dive to great depths and stay underwater for long periods." },
    { animal: "Alpaca", fact: "An alpaca's padded feet help it walk across fragile mountain terrain." }
  ];

  // The letter accepts plain text or an array of text, image, and video blocks.
  // Elements are created safely without injecting HTML from the content file.
  function renderLetterContent(letterData) {
    var container = document.getElementById("letter-content");
    if (!container) return;
    container.replaceChildren();
    var blocks = Array.isArray(letterData)
      ? letterData
      : [{ type: "text", content: letterData == null ? "" : String(letterData) }];

    blocks.forEach(function (block) {
      if (typeof block === "string") block = { type: "text", content: block };
      if (!block || typeof block !== "object") return;

      if (block.type === "image" && block.src) {
        var figure = document.createElement("figure");
        figure.className = "letter-media";
        var image = document.createElement("img");
        image.src = block.src;
        image.alt = block.alt || block.caption || "Photo in the birthday letter";
        image.loading = "lazy";
        figure.append(image);
        if (block.caption) {
          var caption = document.createElement("figcaption");
          caption.textContent = block.caption;
          figure.append(caption);
        }
        container.append(figure);
        return;
      }

      if (block.type === "video" && block.src) {
        var videoFigure = document.createElement("figure");
        videoFigure.className = "letter-media letter-video";
        var video = document.createElement("video");
        video.controls = true;
        video.playsInline = true;
        video.preload = "metadata";
        video.src = block.src;
        if (block.poster) video.poster = block.poster;
        video.setAttribute("aria-label", block.caption || "Video in the birthday letter");
        videoFigure.append(video);
        if (block.caption) {
          var videoCaption = document.createElement("figcaption");
          videoCaption.textContent = block.caption;
          videoFigure.append(videoCaption);
        }
        container.append(videoFigure);
        return;
      }

      if (block.type === "text") {
        var paragraph = document.createElement("p");
        paragraph.textContent = block.content == null ? "" : String(block.content);
        container.append(paragraph);
      }
    });
  }
  renderLetterContent(data.letter);

  // Floating bubbles are generated in the left-side field. The two silly
  // faces appear most often, and consecutive pops always show different emoji.
   var bubbleEmojiPool = [
    "😛", "😛", "😛", "😛", "😛",
    "😋", "😋", "😋", "😋", "😘",
    "🤗", "😗", "🙈", "🥳", "😍", 
    "💜", "✨", "🌸", "🐹", "🦖",
    "🦕", "💕", "🥰", "🌝", "🤠"
  ];
  var lastBubbleEmoji = null;
  var activeBubbleCount = 0;
  var bubbleSpawnTimer = null;
  var maxBubbles = 7;

  function pickBubbleEmoji() {
    var choices = bubbleEmojiPool.filter(function (emoji) {
      return emoji !== lastBubbleEmoji;
    });
    var emoji = choices[Math.floor(Math.random() * choices.length)];
    lastBubbleEmoji = emoji;
    return emoji;
  }

  function removeBubble(bubble) {
    if (!bubble || !bubble.parentNode) return;
    bubble.parentNode.removeChild(bubble);
    activeBubbleCount = Math.max(0, activeBubbleCount - 1);
  }

  function spawnBubble() {
    if (!bubbleField) return;

     if (!document.hidden && activeBubbleCount < maxBubbles) {
      var smallScreen = window.matchMedia && window.matchMedia("(max-width: 640px)").matches;
      var size = smallScreen ? 25 + Math.random() * 10 : 30 + Math.random() * 15;
      var fieldWidth = bubbleField.clientWidth || 120;
      var fieldHeight = bubbleField.clientHeight || window.innerHeight * 0.6;
      var maxLeft = Math.max(0, fieldWidth - size-44);
      var maxTop = Math.max(0, fieldHeight - size - 44);
      var lifetime = 6800 + Math.floor(Math.random() * 3200);

      var bubble = document.createElement("button");
      bubble.type = "button";
      bubble.className = "floating-bubble";
      bubble.setAttribute("aria-label", "Pop this bubble");
      bubble.style.width = size + 50 + "px";
      bubble.style.height = size + 50 + "px";
      bubble.style.left = (Math.random() * maxLeft) + "px";
      bubble.style.top = (Math.random() * maxTop) + "px";
      bubble.style.setProperty("--bubble-duration", lifetime + "ms");
      bubble.style.setProperty("--bubble-drift", ((Math.random() * 34) - 17) + "px");

      var emoji = document.createElement("span");
      emoji.className = "bubble-emoji";
      emoji.setAttribute("aria-hidden", "true");
      bubble.append(emoji);

      var expiryTimer = window.setTimeout(function () {
        removeBubble(bubble);
      }, lifetime);

      bubble.addEventListener("click", function () {
        if (bubble.classList.contains("popped")) return;

        window.clearTimeout(expiryTimer);
        var poppedEmoji = pickBubbleEmoji();
        emoji.textContent = poppedEmoji;
        bubble.classList.add("popped");
        bubble.disabled = true;
        bubble.setAttribute("aria-label", "Popped bubble: " + poppedEmoji);

        window.setTimeout(function () {
          removeBubble(bubble);
        }, reduceMotion ? 700 : 1200);
      });

      bubbleField.append(bubble);
      activeBubbleCount += 1;
    }

    bubbleSpawnTimer = window.setTimeout(spawnBubble, 850 + Math.random() * 1250);
  }

  if (bubbleField) {
    bubbleSpawnTimer = window.setTimeout(spawnBubble, 500);
  }


  // Vertical photo reel: uses the existing memory photos/artwork. It pauses
  // during manual scrolling and resumes after the visitor stops interacting.
  var photoCarousel = document.getElementById("photo-carousel");
  var photoWindow = document.getElementById("photo-carousel-window");
  var photoTrack = document.getElementById("photo-carousel-track");
  var photoResumeTimer = null;
  var photoLastFrame = 0;
  var photoPaused = false;
  var photoSpeed = 15;
  var photoPopup = null;
  var photoPopupMedia = null;
  var photoPopupComment = null;

  function ensurePhotoPopup() {
    if (photoPopup) return;
    photoPopup = document.createElement("dialog");
    photoPopup.className = "photo-popup";
    photoPopup.setAttribute("aria-label", "Expanded memory photo");
    var frame = document.createElement("div");
    frame.className = "photo-popup-frame";
    var close = document.createElement("button");
    close.className = "pixel-btn photo-popup-close";
    close.type = "button";
    close.textContent = "close ×";
    close.setAttribute("aria-label", "Close photo");
    photoPopupMedia = document.createElement("div");
    photoPopupMedia.className = "photo-popup-image";
    photoPopupComment = document.createElement("p");
    photoPopupComment.className = "photo-popup-comment";
    close.addEventListener("click", function () { photoPopup.close(); });
    photoPopup.addEventListener("click", function (event) {
      if (event.target === photoPopup) photoPopup.close();
    });
    photoPopup.addEventListener("close", function () {
      photoPopupMedia.replaceChildren();
      photoPaused = false;
      photoLastFrame = 0;
    });
    frame.append(close, photoPopupMedia, photoPopupComment);
    photoPopup.append(frame);
    document.body.append(photoPopup);
  }

  function openPhotoPopup(memory) {
    ensurePhotoPopup();
    photoPopupMedia.replaceChildren();
    var media;
    if (memory && memory.src && memory.type === "video") {
      media = document.createElement("video");
      media.src = memory.src;
      media.controls = true;
      media.playsInline = true;
    } else if (memory && memory.src) {
      media = document.createElement("img");
      media.src = memory.src;
      media.alt = memory.text || memory.caption || "A birthday memory";
    } else {
      media = document.createElement("canvas");
      media.width = 480;
      media.height = 600;
      window.paintMemory(media, memory && memory.scene != null ? memory.scene : 0);
    }
    photoPopupMedia.append(media);
    var comment = memory && (memory.text || memory.caption) || "";
    photoPopupComment.textContent = comment;
    photoPopupComment.hidden = !comment;
    photoPaused = true;
    if (typeof photoPopup.showModal === "function") photoPopup.showModal();
    else photoPopup.setAttribute("open", "");
  }

  function buildPhotoCard(memory, index) {
    var figure = document.createElement("figure");
    figure.className = "photo-card";
    figure.tabIndex = 0;
    figure.setAttribute("role", "button");
    figure.setAttribute("aria-label", "Open photo: " + (memory && (memory.text || memory.caption) || "birthday memory"));
    figure.addEventListener("click", function () { openPhotoPopup(memory); });
    figure.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openPhotoPopup(memory);
      }
    });
    figure.style.setProperty("--photo-tilt", ((index % 2 ? 1 : -1) * (0.5 + (index % 3) * 0.35)) + "deg");
    if (memory && memory.src && memory.type !== "video") {
      var img = document.createElement("img");
      img.src = memory.src; img.alt = memory.caption || memory.text || "A birthday memory"; img.loading = "lazy";
      function fitPhotoToOrientation() {
        if (img.naturalWidth && img.naturalHeight) {
          figure.classList.toggle("is-landscape", img.naturalWidth > img.naturalHeight);
          figure.classList.toggle("is-portrait", img.naturalHeight >= img.naturalWidth);
        }
      }
      img.addEventListener("load", fitPhotoToOrientation);
      if (img.complete) fitPhotoToOrientation();
      figure.append(img);
    } else if (memory && memory.src && memory.type === "video") {
      var video = document.createElement("video");
      video.src = memory.src; video.muted = true; video.playsInline = true; video.preload = "metadata";
      video.addEventListener("loadedmetadata", function(){
        if (video.videoWidth && video.videoHeight) {
          figure.classList.toggle("is-landscape", video.videoWidth > video.videoHeight);
          figure.classList.toggle("is-portrait", video.videoHeight >= video.videoWidth);
        }
      });
      video.setAttribute("aria-label", memory.caption || "A birthday memory"); figure.append(video);
    } else {
      var canvas = document.createElement("canvas");
      canvas.width = 240; canvas.height = 300;
      window.paintMemory(canvas, memory && memory.scene != null ? memory.scene : index);
      canvas.setAttribute("aria-label", "Illustrated memory"); figure.append(canvas);
    }
    if (memory && memory.caption) { var caption=document.createElement("figcaption"); caption.textContent=memory.caption; figure.append(caption); }
    return figure;
  }

  function setupPhotoCarousel() {
    if (!photoCarousel || !photoWindow || !photoTrack) return;
    var memories = (data.memories || []).slice();
    if (!memories.length) memories = [0,1,2,3,4,5].map(function(scene){ return {scene:scene,caption:"a little happy moment"}; });
    memories.forEach(function(memory,index){ photoTrack.append(buildPhotoCard(memory,index)); });
    memories.forEach(function(memory,index){ photoTrack.append(buildPhotoCard(memory,index+memories.length)); });
    if (reduceMotion) return;

    function pauseAndResume() {
      photoPaused=true; window.clearTimeout(photoResumeTimer);
      photoResumeTimer=window.setTimeout(function(){ photoPaused=false; photoLastFrame=0; },2400);
    }
    ["wheel","touchstart","pointerdown","keydown"].forEach(function(type){ photoWindow.addEventListener(type,pauseAndResume,{passive:type!=="keydown"}); });
    function animatePhotos(timestamp) {
      if (!photoLastFrame) photoLastFrame=timestamp;
      var delta=Math.min(40,timestamp-photoLastFrame); photoLastFrame=timestamp;
      if (!photoPaused && !document.hidden) {
        var loopHeight=photoTrack.scrollHeight/2;
        photoWindow.scrollTop+=(photoSpeed*delta)/1000;
        if (loopHeight>0 && photoWindow.scrollTop>=loopHeight) photoWindow.scrollTop-=loopHeight;
      }
      window.requestAnimationFrame(animatePhotos);
    }
    window.requestAnimationFrame(animatePhotos);
    document.addEventListener("visibilitychange",function(){ photoLastFrame=0; });
  }
  setupPhotoCarousel();

  function setHint(message) {
    hint.textContent = message;
  }

  function spawnEnvelopeSparkles(originEl, count) {
    if (reduceMotion || !envelope) return;
    var symbols = ["✦", "✧", "♥", "✨", "⋆"];
    var colors = ["#fff4b8", "#f3b6c8", "#e7d8f8", "#ffd66e", "#ffffff"];
    var envRect = envelope.getBoundingClientRect();
    var origRect = originEl ? originEl.getBoundingClientRect() : envRect;
    var cx = origRect.left - envRect.left + origRect.width / 2;
    var cy = origRect.top - envRect.top + origRect.height / 2;

    for (var i = 0; i < (count || 14); i++) {
      var spark = document.createElement("span");
      spark.className = "envelope-sparkle";
      spark.textContent = symbols[i % symbols.length];
      spark.style.color = colors[i % colors.length];
      spark.style.left = cx + "px";
      spark.style.top = cy + "px";
      var angle = (Math.PI * 2 * i) / (count || 14) + (Math.random() * 0.45 - 0.22);
      var dist = 48 + Math.random() * 78;
      spark.style.setProperty("--sx", Math.round(Math.cos(angle) * dist) + "px");
      spark.style.setProperty("--sy", Math.round(Math.sin(angle) * dist - 18) + "px");
      spark.style.setProperty("--srot", Math.round((Math.random() - 0.5) * 260) + "deg");
      envelope.append(spark);
      (function (el) {
        window.setTimeout(function () {
          if (el.parentNode) el.parentNode.removeChild(el);
        }, 900);
      })(spark);
    }
  }

  function flapIsOpen() {
    return envelope.classList.contains("flap-open");
  }

  function letterIsOut() {
    return envelope.classList.contains("letter-out");
  }

  function openEnvelope() {
    suppressTabClick = false;
    if (flapIsOpen() || envelope.dataset.state === "closing" || letterIsOut()) return;
    window.clearTimeout(returnTimer);
    envelope.classList.remove("returning", "seal-restamping");
    envelope.classList.add("seal-breaking");
    spawnEnvelopeSparkles(seal, 16);
    window.setTimeout(function () {
      envelope.classList.remove("seal-breaking");
      envelope.classList.add("flap-open");
      envelope.dataset.state = "open";
      seal.setAttribute("aria-expanded", "true");
      setHint("the flap is open · drag the tab up to unfold your letter");
    }, reduceMotion ? 0 : 180);
  }

  function extractLetter() {
    if (!flapIsOpen() || letterIsOut()) return;
    envelope.classList.remove("dragging-letter");
    envelope.style.removeProperty("--drag-y");
    spawnEnvelopeSparkles(tab, 18);
    envelope.classList.add("letter-out");
    envelope.dataset.state = "letter-out";
    tab.setAttribute("aria-expanded", "true");
    tab.setAttribute("tabindex", "-1");
    closeLetter.setAttribute("tabindex", "0");
    letterScroll.setAttribute("tabindex", "0");
    stage.classList.add("reading");
    document.body.classList.add("letter-reading");
    setHint("your letter is unfolded · scroll inside to read");
  }

  function endDrag(event) {
    if (!drag || event.pointerId !== drag.id) return;

    var distance = Math.max(0, drag.startY - event.clientY);
    suppressTabClick = drag.moved;
    drag = null;
    envelope.classList.remove("dragging-letter");

    if (distance >= DRAG_THRESHOLD) {
      extractLetter();
    } else {
      envelope.style.removeProperty("--drag-y");
    }
  }

  seal.addEventListener("click", openEnvelope);

  tab.addEventListener("pointerdown", function (event) {
    suppressTabClick = false;
    if (!flapIsOpen() || letterIsOut()) return;

    drag = {
      id: event.pointerId,
      startY: event.clientY,
      moved: false,
    };
    envelope.classList.add("dragging-letter");
    try {
      tab.setPointerCapture(event.pointerId);
    } catch (error) {
      // Pointer capture is a progressive enhancement; the click fallback remains available.
    }
  });

  tab.addEventListener("pointermove", function (event) {
    if (!drag || event.pointerId !== drag.id) return;

    var distance = Math.max(0, Math.min(170, drag.startY - event.clientY));
    if (distance > 5) drag.moved = true;
    envelope.style.setProperty("--drag-y", (-distance) + "px");
  });

  tab.addEventListener("pointerup", endDrag);
  tab.addEventListener("pointercancel", function (event) {
    if (!drag || event.pointerId !== drag.id) return;
    drag = null;
    envelope.classList.remove("dragging-letter");
    envelope.style.removeProperty("--drag-y");
    suppressTabClick = true;
  });

  // Clicking the pull tab, or activating it with the keyboard, is an accessible
  // alternative to dragging the letter out.
  tab.addEventListener("click", function (event) {
    if (suppressTabClick) {
      suppressTabClick = false;
      event.preventDefault();
      return;
    }
    extractLetter();
  });

  function returnLetter() {
    if (!letterIsOut()) return;
    suppressTabClick = false;

    window.clearTimeout(returnTimer);
    envelope.classList.remove("letter-out", "dragging-letter");
    envelope.classList.add("returning");
    envelope.dataset.state = "returning";
    envelope.style.removeProperty("--drag-y");
    tab.setAttribute("aria-expanded", "false");
    tab.setAttribute("tabindex", "0");
    closeLetter.setAttribute("tabindex", "-1");
    letterScroll.setAttribute("tabindex", "-1");
    setHint("sliding the letter back into its envelope...");

    // Let the paper fold and slide into the pocket before closing the flap.
    returnTimer = window.setTimeout(function () {
      envelope.classList.remove("flap-open", "returning");
      envelope.classList.add("flap-closing");
      envelope.dataset.state = "closing";
      seal.setAttribute("aria-expanded", "false");

      window.setTimeout(function () {
        envelope.classList.remove("flap-closing");
        envelope.classList.add("seal-restamping");
        spawnEnvelopeSparkles(seal, 10);
        stage.classList.remove("reading");
        document.body.classList.remove("letter-reading");
        envelope.dataset.state = "sealed";
        setHint("click the seal to open the envelope");
        seal.focus({ preventScroll: true });
        window.setTimeout(function () {
          envelope.classList.remove("seal-restamping");
        }, 450);
      }, FLAP_CLOSE_MS);
    }, LETTER_RETURN_MS);
  }

  closeLetter.addEventListener("click", returnLetter);

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && letterIsOut()) returnLetter();
  });

  function button(label) {
    var el = document.createElement("button");
    el.type = "button";
    el.className = "pixel-btn";
    el.textContent = label;
    return el;
  }

  function listFor(kind) {
    if (kind === "encouragement") return data.verses;
    if (kind === "jokes") return data.jokes;
    return animalFacts;
  }

  function pickIndex(kind) {
    var list = listFor(kind);
    var index = Math.floor(Math.random() * list.length);
    if (list.length > 1) {
      while (index === lastIndex[kind]) index = Math.floor(Math.random() * list.length);
    }
    lastIndex[kind] = index;
    return index;
  }

  function memoryCard(memory) {
    var figure = document.createElement("figure");
    figure.className = "viewer";
    if (memory.src && memory.type === "video") {
      var video = document.createElement("video");
      video.src = memory.src;
      video.controls = true;
      video.playsInline = true;
      figure.append(video);
    } else if (memory.src) {
      var img = document.createElement("img");
      img.src = memory.src;
      img.alt = memory.caption || "";
      figure.append(img);
    } else {
      var canvas = document.createElement("canvas");
      canvas.className = "memory-art";
      window.paintMemory(canvas, memory.scene || 0);
      figure.append(canvas);
    }
    if (memory.text) {
      var text = document.createElement("p");
      text.className = "quote";
      text.textContent = memory.text;
      figure.append(text);
    }
    if (memory.caption) {
      var caption = document.createElement("figcaption");
      caption.textContent = memory.caption;
      figure.append(caption);
    }
    return figure;
  }

  function renderPull(kind) {
    panelTitle.textContent = titles[kind];
    panelBody.replaceChildren();
    var list = listFor(kind);
    if (!list.length) {
      var empty = document.createElement("p");
      empty.className = "empty";
      empty.textContent = kind === "memories" ? "No animal facts yet" : "Nothing in this jar yet";
      panelBody.append(empty);
      return;
    }
    var item = list[pickIndex(kind)];
    if (kind === "memories") {
      var animal = document.createElement("p");
      animal.className = "cite";
      animal.textContent = item.animal;
      var animalPhoto = document.createElement("img");
      animalPhoto.className = "animal-fact-photo";
      animalPhoto.alt = item.animal;
      animalPhoto.loading = "lazy";
      animalPhoto.hidden = true;
      panelBody.append(animal, animalPhoto);

      // Look up a representative photo using the animal name already in the fact list.
      fetch("https://en.wikipedia.org/api/rest_v1/page/summary/" + encodeURIComponent(item.animal))
        .then(function (response) {
          if (!response.ok) throw new Error("Animal image not found");
          return response.json();
        })
        .then(function (page) {
          if (page.thumbnail && page.thumbnail.source) {
            animalPhoto.src = page.thumbnail.source;
            animalPhoto.hidden = false;
          }
        })
        .catch(function () {
          animalPhoto.hidden = true;
        });

      var fact = document.createElement("p");
      fact.className = "quote";
      fact.textContent = item.fact;
      panelBody.append(fact);
    } else if (kind === "encouragement") {
      var quote = document.createElement("p");
      quote.className = "quote";
      quote.textContent = item.text;
      var cite = document.createElement("p");
      cite.className = "cite";
      cite.textContent = item.ref;
      panelBody.append(quote, cite);
    } else {
      var line = document.createElement("p");
      line.className = "quote";
      line.textContent = item;
      panelBody.append(line);
    }
    var next = button("pull another");
    next.addEventListener("click", function () {
      renderPull(kind);
    });
    panelBody.append(next);
  }

  var animalJar = document.querySelector('[data-jar="memories"]');
  if (animalJar) {
    var animalJarCaption = animalJar.querySelector(".jar-caption");
    if (animalJarCaption) animalJarCaption.textContent = "animal facts";
    animalJar.setAttribute("aria-label", "Open animal facts jar");
  }

  document.querySelectorAll("[data-jar]").forEach(function (jar) {
    jar.addEventListener("click", function () {
      renderPull(jar.dataset.jar);
      if (!panel.open) panel.showModal();
    });
  });

  panelClose.addEventListener("click", function () {
    panel.close();
  });

  panel.addEventListener("click", function (event) {
    if (event.target === panel) panel.close();
  });
})();
