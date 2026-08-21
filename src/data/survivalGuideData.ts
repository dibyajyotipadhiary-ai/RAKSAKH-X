export interface DisasterGuideItem {
  id: string;
  name: string;
  categoryType: "natural" | "man-made" | "technological" | "environmental" | "biological";
  categoryLabel: string;
  iconName: string;
  tagline: string;
  description: string;
  severityLevel: "critical" | "high" | "moderate" | "standard";
  dos: string[];
  donts: string[];
  preparedness: string[];
  emergencyGuidance: string[];
  whenToEvacuate: string;
  emergencyKit: string[];
  officialAlertAgency: string;
}

export const DISASTER_GUIDES: DisasterGuideItem[] = [
  {
    id: "flood",
    name: "Flood",
    categoryType: "natural",
    categoryLabel: "Hydrological",
    iconName: "Waves",
    tagline: "Rising inundation, heavy runoff, and river overflow",
    description: "Rapid water level rise overwhelming riverbanks, drainage networks, and surrounding habitable plains.",
    severityLevel: "critical",
    dos: [
      "Move to designated high ground or evacuation shelters immediately upon alert.",
      "Switch off main electrical breakers and gas cylinders before evacuating.",
      "Boil drinking water or use purification tablets to prevent waterborne diseases.",
      "Listen to official CWC, IMD, and NDMA emergency bulletins via battery radio or mobile alerts.",
      "Assist vulnerable neighbors including children, elderly citizens, and disabled persons.",
      "Keep an emergency grab-bag ready with essential medicines, waterproof torch, and documents."
    ],
    donts: [
      "Do not walk, swim, or drive through moving floodwaters (turn around, don't drown).",
      "Do not touch fallen power lines or electrical switches while standing in water.",
      "Do not drink raw untreated tap or floodwater.",
      "Do not disregard official evacuation warnings or delay departure.",
      "Do not spread unverified rumors on social media channels.",
      "Do not return to submerged dwellings until structural stability is certified by authorities."
    ],
    preparedness: [
      "Identify high-ground flood evacuation routes and local emergency shelters.",
      "Elevate critical household appliances and seal ground-level electrical sockets.",
      "Store at least 72 hours of clean drinking water and non-perishable canned food."
    ],
    emergencyGuidance: [
      "If trapped inside a building, move to the highest floor (do not climb into closed attics without roof access).",
      "Signal emergency search and rescue teams using bright cloth or whistle."
    ],
    whenToEvacuate: "Evacuate immediately when water crosses Warning Level or when local administration sounds flood sirens.",
    emergencyKit: ["Packaged water", "Waterproof dry-bag", "Chlorine tablets", "Torch with spare cells", "First-aid kit"],
    officialAlertAgency: "Central Water Commission (CWC) & State Disaster Management Authority (SDMA)"
  },
  {
    id: "cyclone",
    name: "Cyclone",
    categoryType: "natural",
    categoryLabel: "Meteorological",
    iconName: "Wind",
    tagline: "Destructive gale-force winds, storm surge, and torrential downpours",
    description: "Intense tropical low-pressure vortex producing destructive wind speeds exceeding 120 km/h and coastal storm surge inundation.",
    severityLevel: "critical",
    dos: [
      "Remain indoors inside a reinforced room away from glass windows and doors.",
      "Secure or store loose outdoor furniture, tin roofs, and lightweight structures.",
      "Board up or tape glass windows with criss-cross heavy tape to prevent shattering.",
      "Disconnect electrical appliances and keep emergency power banks charged.",
      "Follow IMD Doppler radar bulletins and cyclone warning flags.",
      "Stay in designated cyclone relief shelters if residing in coastal kuccha houses."
    ],
    donts: [
      "Do not venture out during the eye of the storm when winds temporarily subside.",
      "Do not stand near tall trees, hoardings, or high-tension electrical cables.",
      "Do not venture into the sea or navigate fishing craft during active cyclone alerts.",
      "Do not park vehicles under old trees or unstable structures.",
      "Do not rely on unverified broadcast messages or panic forwarding."
    ],
    preparedness: [
      "Trim overhanging tree branches close to power cables and home roofs.",
      "Store ready-to-eat dry rations, matches, candles, and battery-powered radios.",
      "Know your nearest cyclone shelter location and primary access road."
    ],
    emergencyGuidance: [
      "If the roof begins to lift, take shelter under a solid wooden table or heavy mattress.",
      "Keep shoes on to protect feet from flying glass shards and debris."
    ],
    whenToEvacuate: "Evacuate at least 12 hours before landfall if living within 5 km of the coastline or in low-elevation huts.",
    emergencyKit: ["Transistor radio", "Power bank", "High-beam torch", "Essential prescriptions", "Waterproof identification pouch"],
    officialAlertAgency: "India Meteorological Department (IMD) & INCOIS"
  },
  {
    id: "earthquake",
    name: "Earthquake",
    categoryType: "natural",
    categoryLabel: "Geophysical",
    iconName: "Activity",
    tagline: "Sudden crustal rupture, ground shaking, and structural shockwaves",
    description: "Sudden release of tectonic strain energy causing ground violent shaking, fault slips, and potential structural collapse.",
    severityLevel: "critical",
    dos: [
      "DROP, COVER, and HOLD ON under a sturdy table, desk, or reinforced interior corner.",
      "Protect your head and neck with your arms or heavy cushion.",
      "Stay indoors until the shaking stops, then exit via staircases (never use elevators).",
      "If outdoors, move to an open clear ground away from buildings, power cables, and flyovers.",
      "Turn off the domestic gas cylinder valve immediately after tremors cease.",
      "Be prepared for subsequent aftershocks by maintaining alert footing."
    ],
    donts: [
      "Do not use elevators or lifts during or immediately after seismic shaking.",
      "Do not stand in doorways of modern framed buildings (tables provide superior protection).",
      "Do not rush outside in panic during active shaking to avoid falling masonry and glass.",
      "Do not light matches, candles, or lighters in case of underground gas leaks.",
      "Do not enter visibly damaged or cracked buildings until safety inspections are conducted."
    ],
    preparedness: [
      "Anchor tall bookshelves, water heaters, and heavy cupboards firmly to wall studs.",
      "Practice regular family Drop, Cover, and Hold On safety drills.",
      "Locate building gas, water, and electrical master shut-off valves."
    ],
    emergencyGuidance: [
      "If trapped under debris: cover your mouth with cloth, tap rhythmically on metal pipes or walls, and avoid yelling to conserve oxygen."
    ],
    whenToEvacuate: "Evacuate buildings immediately after primary shaking stops to avoid aftershock collapse risks.",
    emergencyKit: ["Dust mask", "Sturdy work gloves", "Whistle", "First-aid trauma kit", "Emergency cash"],
    officialAlertAgency: "National Center for Seismology (NCS) & NDMA"
  },
  {
    id: "landslide",
    name: "Landslide",
    categoryType: "natural",
    categoryLabel: "Geophysical",
    iconName: "Mountain",
    tagline: "Slope failure, rockfall, and rapid debris mudflows",
    description: "Downward movement of rock, soil, and debris along hillside slopes triggered by saturated rainfall or seismic tremors.",
    severityLevel: "high",
    dos: [
      "Evacuate mountain slopes immediately upon noticing ground cracks, tilting trees, or sudden muddy springs.",
      "Listen for unusual sounds such as cracking trees, tumbling boulders, or rumbling freight-train noises.",
      "Stay alert when driving along mountain ghat roads during continuous torrential downpours.",
      "Move perpendicular to the direction of debris flow toward ridgelines or elevated stable ground.",
      "Report road fissures or slope bulging to local public works departments and police."
    ],
    donts: [
      "Do not build settlements or sleep in lower valley rooms directly below steep unstable cut-slopes.",
      "Do not cross active landslide debris paths or flowing mud channels.",
      "Do not approach recent landslide scars; secondary collapses are extremely frequent.",
      "Do not divert natural hillside drainage water onto loose unconsolidated slopes."
    ],
    preparedness: [
      "Plant deep-rooted native vegetation along hill slope terraces to bind topsoil.",
      "Maintain clear weep holes in retaining walls and concrete drainage ditches."
    ],
    emergencyGuidance: [
      "If escape is impossible, curl into a tight ball and protect your head with your arms and heavy coats."
    ],
    whenToEvacuate: "Evacuate hillside dwellings when rainfall exceeds 150mm in 24 hours or when slope distress cracks widen.",
    emergencyKit: ["High-visibility rain gear", "Emergency headlamp", "High-energy food bars", "Rope & carabiners"],
    officialAlertAgency: "Geological Survey of India (GSI) & ISRO Bhuvan"
  },
  {
    id: "avalanche",
    name: "Avalanche",
    categoryType: "natural",
    categoryLabel: "Cryospheric",
    iconName: "Snowflake",
    tagline: "High-velocity snow mass, slab fractures, and powder blast surges",
    description: "Rapid downhill surge of snow, ice, and alpine debris down mountain couloirs and steep snowpack gradients.",
    severityLevel: "critical",
    dos: [
      "Check Defense Geo-informatics Research Establishment (DGRE) avalanche warning bulletins before alpine travel.",
      "Carry and activate Avalanche Transceivers (beacons), probe poles, and snow shovels.",
      "If caught, discard heavy skis/poles and execute swimming motions to remain near the snow surface.",
      "Create an air pocket in front of your mouth and chest before the snow comes to a complete rest.",
      "Wear bright reflective avalanche-rescue beacons (RECCO tags) on jackets and packs."
    ],
    donts: [
      "Do not traverse open snow slopes angled between 30° and 45° after heavy fresh snowfall.",
      "Do not travel in avalanche terrain alone or without standard avalanche safety gear.",
      "Do not shout or panic while buried; conserve oxygen and wait for transceiver detection."
    ],
    preparedness: [
      "Undergo certified mountain avalanche safety and companion rescue training.",
      "Avoid travel on leeward slopes overloaded with wind-drifted snow slabs."
    ],
    emergencyGuidance: [
      "Push an arm or ski pole toward the snow surface to provide a visual marker for surface rescue teams."
    ],
    whenToEvacuate: "Move out of designated avalanche run-out paths when DGRE issues Stage-4 or Stage-5 avalanche warnings.",
    emergencyKit: ["Avalanche transceiver", "Collapsible probe", "Aluminium snow shovel", "Thermal foil blanket"],
    officialAlertAgency: "DGRE (DRDO) & Indian Army High Altitude Warfare School"
  },
  {
    id: "lightning",
    name: "Lightning",
    categoryType: "natural",
    categoryLabel: "Meteorological",
    iconName: "Zap",
    tagline: "Atmospheric electrostatic discharge, cloud-to-ground strikes",
    description: "High-voltage electrostatic discharge between cloud systems and the earth, delivering destructive current spikes.",
    severityLevel: "critical",
    dos: [
      "Follow the 30/30 Rule: If time between lightning flash and thunder is under 30 seconds, seek shelter.",
      "Take shelter inside a fully enclosed substantial building or hard-topped metal vehicle.",
      "If caught in an open field, crouch low on the balls of your feet with heels touching and head tucked.",
      "Unplug desktop computers, televisions, and air conditioners before thunderstorm arrival.",
      "Provide immediate CPR to strike victims; victims do not retain electrical charge and are safe to touch."
    ],
    donts: [
      "Do not stand under isolated tall trees or near metal fences, flagpoles, and power poles.",
      "Do not use corded landline phones or shower/wash dishes during active thunderstorms.",
      "Do not lie flat on the ground (this increases ground-current exposure area).",
      "Do not shelter under tin sheds, bus stops with metal roofs, or open tractor trailers.",
      "Do not swim or remain in outdoor ponds, lakes, or swimming pools."
    ],
    preparedness: [
      "Install certified lightning arresters and surge protection devices on building rooftops.",
      "Monitor the Damini Lightning Alert mobile app for real-time localized strike tracking."
    ],
    emergencyGuidance: [
      "If your hair stands on end or skin tingles, lightning strike is imminent: instantly drop into lightning crouch position."
    ],
    whenToEvacuate: "Clear open agricultural fields and metal scaffolds 30 minutes before convective storm arrival.",
    emergencyKit: ["Battery-operated radio", "First-aid burn dressings", "Insulated rubber-soled footwear"],
    officialAlertAgency: "IMD Convective Storm Cell & IITM Pune (Damini Grid)"
  },
  {
    id: "thunderstorm",
    name: "Thunderstorm",
    categoryType: "natural",
    categoryLabel: "Meteorological",
    iconName: "CloudLightning",
    tagline: "Severe convective squall, hail, downbursts, and heavy rain",
    description: "Violent convective storm system accompanied by lightning, localized squall winds, hail, and torrential rainfall.",
    severityLevel: "high",
    dos: [
      "Secure outdoor loose items, tin sheds, construction sheeting, and solar panel arrays.",
      "Stay indoors away from external windows, skylights, and patio glass doors.",
      "Slow down motor vehicles and pull safely away from large roadside hoardings and trees.",
      "Keep livestock and domestic pets inside secure, covered masonry shelters."
    ],
    donts: [
      "Do not drive at high speeds across water-logged bridges during violent wind gusts.",
      "Do not touch metal plumbing fixtures or electrical appliances during active strikes.",
      "Do not venture into open farmlands with metal umbrellas or agricultural implements."
    ],
    preparedness: [
      "Inspect home roof gutters and reinforce lightweight terrace sheds.",
      "Check IMD Nowcast radar alerts for 3-hour localized storm projections."
    ],
    emergencyGuidance: [
      "If hail begins, cover vehicles and shelter under reinforced masonry roofs."
    ],
    whenToEvacuate: "Seek sturdy shelter when squall wind speeds exceed 60 km/h.",
    emergencyKit: ["Flashlight", "Rain ponchos", "Heavy duty tape", "Emergency power bank"],
    officialAlertAgency: "India Meteorological Department (IMD Nowcast)"
  },
  {
    id: "heatwave",
    name: "Heat Wave",
    categoryType: "natural",
    categoryLabel: "Climatological",
    iconName: "Sun",
    tagline: "Extreme ambient temperatures, thermal stress, and wet-bulb heat index",
    description: "Prolonged period of abnormally high atmospheric temperatures exceeding regional climatological thresholds.",
    severityLevel: "high",
    dos: [
      "Drink copious amounts of clean drinking water, ORS, buttermilk, and lemon water frequently.",
      "Wear lightweight, loose-fitting, light-colored breathable cotton clothing.",
      "Keep indoor living areas shaded using curtains, blinds, or wet straw khas mats.",
      "Cover head with a wide-brimmed hat, cloth, or umbrella when stepping outdoors.",
      "Recognize heatstroke symptoms: dizziness, nausea, confusion, high body temperature, cessation of sweating."
    ],
    donts: [
      "Do not step outdoors during peak solar radiation hours between 12:00 PM and 3:30 PM.",
      "Do not leave children, elderly persons, or pets unattended inside locked parked vehicles.",
      "Do not consume alcohol, heavily carbonated beverages, or excess caffeine (accelerates dehydration).",
      "Do not engage in strenuous physical exercise or heavy construction during midday heat."
    ],
    preparedness: [
      "Paint rooftops with solar-reflective white cool-roof coatings.",
      "Keep oral rehydration solution (ORS) packets and ice packs stocked at home."
    ],
    emergencyGuidance: [
      "For suspected heatstroke: move victim to cool shade immediately, apply cold wet towels to neck/armpits, and call emergency ambulance 108."
    ],
    whenToEvacuate: "Move vulnerable elderly and infants to air-cooled community cooling centers if indoor temperatures exceed 42°C.",
    emergencyKit: ["ORS packets", "Thermal insulated flask", "Sunscreen", "Cotton scarf", "Electrolyte powder"],
    officialAlertAgency: "IMD Heat Action Cell & National Disaster Management Authority"
  },
  {
    id: "coldwave",
    name: "Cold Wave",
    categoryType: "natural",
    categoryLabel: "Climatological",
    iconName: "ThermometerSnowflake",
    tagline: "Severe temperature plunge, frost, and dense ground fog",
    description: "Rapid drop in minimum atmospheric temperatures significantly below seasonal averages, accompanied by icy northerly winds.",
    severityLevel: "moderate",
    dos: [
      "Dress in multiple layers of warm woolen and thermal clothing rather than a single thick layer.",
      "Cover ears, nose, hands, and feet to prevent frostbite and chilblains.",
      "Consume warm, nutrient-dense fluids and balanced hot meals regularly.",
      "Provide warm bedding and sheltered enclosures for domestic cattle and pets.",
      "Ensure proper room ventilation if using charcoal braziers (angithi) or fuel heaters to prevent carbon monoxide poisoning."
    ],
    donts: [
      "Do not leave charcoal heaters burning in closed, unventilated sleeping bedrooms.",
      "Do not ignore prolonged shivering or numbness in fingers and toes (signs of hypothermia).",
      "Do not drive through dense zero-visibility fog without hazard lights and defrosters on.",
      "Do not expose infants or elderly persons to direct icy night drafts."
    ],
    preparedness: [
      "Insulate drafty windows and doors with heavy weatherstripping.",
      "Stock adequate firewood, blankets, and thermal flasks before onset of peak winter months."
    ],
    emergencyGuidance: [
      "For hypothermia: warm the person's torso first with warm dry blankets; avoid hot baths or direct vigorous rubbing of extremities."
    ],
    whenToEvacuate: "Move homeless individuals to municipal night shelters (Rain Baseras) during Red Alert frost periods.",
    emergencyKit: ["Thermal blankets", "Insulated gloves", "Woolen caps", "Lip balm & moisturizer", "Flask"],
    officialAlertAgency: "India Meteorological Department (IMD Winter Cell)"
  },
  {
    id: "drought",
    name: "Drought",
    categoryType: "environmental",
    categoryLabel: "Hydro-Meteorological",
    iconName: "SunDim",
    tagline: "Prolonged rainfall deficit, aquifer depletion, and agricultural moisture stress",
    description: "Extended deficiency in regional precipitation resulting in acute water shortages, crop desiccation, and hydrological stress.",
    severityLevel: "high",
    dos: [
      "Implement drip irrigation, micro-sprinklers, and moisture-retaining soil mulching techniques.",
      "Harvest every drop of rooftop rainwater and recharge local percolation borewells.",
      "Adopt drought-resistant crop varieties such as millets, pulses, and sorghum.",
      "Recycle household greywater for toilet flushing and garden irrigation.",
      "Ration community potable water reserves with strict priority for drinking and sanitation."
    ],
    donts: [
      "Do not waste municipal potable water on vehicle washing, lawns, or ornamental fountains.",
      "Do not flood-irrigate fields during peak evaporation hours.",
      "Do not discharge untreated pollutants into shrinking village ponds and reservoir beds."
    ],
    preparedness: [
      "Construct community check-dams, contour trenches, and farm ponds (Khet Talab).",
      "Establish village community grain and fodder banks (Chara Banks)."
    ],
    emergencyGuidance: [
      "Track groundwater piezometric levels and maintain strict borehole extraction quotas."
    ],
    whenToEvacuate: "Relocate livestock to district cattle relief camps when local fodder and drinking supplies fail completely.",
    emergencyKit: ["Water storage barrels", "Water purifying filters", "Fodder seeds", "Grain storage bins"],
    officialAlertAgency: "Ministry of Agriculture & Central Ground Water Board (CGWB)"
  },
  {
    id: "wildfire",
    name: "Forest Fire / Wildfire",
    categoryType: "environmental",
    categoryLabel: "Ecological",
    iconName: "Flame",
    tagline: "Canopy wildfire, uncontrolled brush fires, and smoke haze",
    description: "Rapidly spreading combustion of forest biomass, brush, and canopy fueled by dry winds and high temperatures.",
    severityLevel: "critical",
    dos: [
      "Create a 30-meter defensible space around forest-fringe houses by clearing dry leaves and deadwood.",
      "Report smoke plumes or crown fire sightings immediately to the local Forest Range Office (toll-free).",
      "Evacuate along pre-planned downhill roads away from the prevailing wind direction.",
      "Wear N95 particulate respirators or damp cloth masks to filter toxic smoke particulates.",
      "Help forest rangers maintain seasonal firelines (counter-burn strips)."
    ],
    donts: [
      "Do not discard unextinguished cigarette butts, beedis, or matchsticks in dry forest undergrowth.",
      "Do not light unattended campfires or burn farm stubble near forest boundary lines.",
      "Do not attempt to outrun a fast uphill-advancing wildfire (fire climbs uphill far faster than downhill).",
      "Do not re-enter burnt forest zones until smoldering root systems are confirmed cold."
    ],
    preparedness: [
      "Keep outdoor water tanks, garden hoses, and fire beaters readily accessible.",
      "Subscribe to Forest Survey of India (FSI) Van Agni satellite fire alert SMS notifications."
    ],
    emergencyGuidance: [
      "If trapped by wildfire: seek a cleared rock clearing or water body, lie prone, and cover yourself with non-synthetic wet soil or blankets."
    ],
    whenToEvacuate: "Evacuate village dwellings immediately when smoke thickens and fire crosses the outer ridge perimeter.",
    emergencyKit: ["N95 particulate masks", "Goggles", "Heavy cotton clothing", "Emergency whistle", "Water flask"],
    officialAlertAgency: "Forest Survey of India (FSI Van Agni) & State Forest Departments"
  },
  {
    id: "tsunami",
    name: "Tsunami",
    categoryType: "natural",
    categoryLabel: "Oceanographic",
    iconName: "Waves",
    tagline: "Seismic ocean wave train, sudden coastal water recession and surge",
    description: "Series of massive oceanic wave crests generated by undersea megathrust earthquakes or submarine volcanic landslides.",
    severityLevel: "critical",
    dos: [
      "If you feel strong coastal earthquake shaking or see the sea rapidly receding, RUN to high ground immediately.",
      "Move at least 2 km inland or to an elevation of at least 30 meters above mean sea level.",
      "If caught on a ship in deep open ocean, remain out at sea; do not attempt to return to coastal harbors.",
      "Climb to the top floor (3rd floor or higher) of a reinforced concrete building only if inland evacuation is impossible.",
      "Stay away from beaches until INCOIS issues an official All Clear (tsunami waves arrive in multiple crests over hours)."
    ],
    donts: [
      "Do not go to the beach or harbor to observe the exposed sea floor during sudden water recession.",
      "Do not return to coastal zones after the first wave; subsequent waves are often significantly larger.",
      "Do not navigate boats into shallow estuaries or ports during active tsunami warnings."
    ],
    preparedness: [
      "Know your local Tsunami Ready coastal evacuation routes and emergency high-ground assembly points.",
      "Heed Indian National Centre for Ocean Information Services (INCOIS) early warning sirens."
    ],
    emergencyGuidance: [
      "If swept up by tsunami water: grab floating debris or tree trunks and protect your head from impact."
    ],
    whenToEvacuate: "Evacuate coastal strips INSTANTLY upon feeling strong ground tremors or hearing tsunami sirens.",
    emergencyKit: ["Life jacket", "Waterproof documents bag", "Emergency beacon", "Water bottles", "High-calorie bars"],
    officialAlertAgency: "INCOIS Tsunami Early Warning Centre (ITEWC), Hyderabad"
  },
  {
    id: "volcano",
    name: "Volcanic Eruption",
    categoryType: "natural",
    categoryLabel: "Geophysical",
    iconName: "Flame",
    tagline: "Pyroclastic flows, volcanic ash cloud, and molten lava extrusion",
    description: "Explosive or effusive discharge of volcanic ash, toxic gases, pyroclastic surges, and molten magma from planetary vents.",
    severityLevel: "critical",
    dos: [
      "Evacuate the designated volcanic exclusion zone immediately upon volcanic alert elevation.",
      "Wear airtight goggles and N95 masks to protect eyes and respiratory tract from abrasive silica ash.",
      "Seal all house doors, windows, and chimney flues with damp towels and plastic sheeting.",
      "Clear heavy accumulation of volcanic ash from rooftops to prevent structural collapse."
    ],
    donts: [
      "Do not drive vehicles through heavy ashfall (abrasive ash clogs air filters and stalls engines).",
      "Do not approach active lava flows, lahars (volcanic mudflows), or geothermal fumaroles.",
      "Do not wash fine volcanic ash into domestic plumbing drains (it solidifies into cement-like blockage)."
    ],
    preparedness: [
      "Keep protective eyewear, particulate respirators, and heavy-duty dust covers in stock.",
      "Review regional volcanic aviation color codes and civil defense evacuation zones."
    ],
    emergencyGuidance: [
      "If caught outdoors in ashfall: seek indoor shelter immediately, cover skin completely, and breathe through damp cloth."
    ],
    whenToEvacuate: "Evacuate upon Stage-3 volcanic unrest notification or seismic swarm detection near the crater.",
    emergencyKit: ["Sealed goggles", "N95 masks", "Emergency radio", "Sturdy boots", "Plastic drop sheets"],
    officialAlertAgency: "Geological Survey of India (GSI) & Indian Coast Guard"
  },
  {
    id: "chemical-leak",
    name: "Chemical Leakage",
    categoryType: "technological",
    categoryLabel: "Hazmat",
    iconName: "Biohazard",
    tagline: "Toxic vapor plume, hazardous industrial discharge, and caustic dispersion",
    description: "Accidental release of dangerous toxic industrial chemicals into the atmosphere, water bodies, or soil systems.",
    severityLevel: "critical",
    dos: [
      "Move crosswind or upwind immediately (never run downwind of the moving chemical vapor cloud).",
      "Cover nose and mouth with a damp cotton cloth or chemical respirator.",
      "If indoors, shelter in place: seal all doors, windows, AC vents, and exhaust fans with duct tape.",
      "Wash exposed eyes and skin with clean running water for at least 15 minutes.",
      "Follow local District Emergency Operations Centre (DEOC) decontamination protocols."
    ],
    donts: [
      "Do not light any matches, electrical switches, or ignite motors in the vicinity of volatile vapors.",
      "Do not consume exposed outdoor food, open water, or fruits from the contaminated zone.",
      "Do not enter low-lying basements or trenches (heavy toxic gases settle into depressions)."
    ],
    preparedness: [
      "Know the emergency off-site disaster management plan for nearby Major Accident Hazard (MAH) factories.",
      "Keep chemical-resistant emergency goggles and activated-charcoal masks at home."
    ],
    emergencyGuidance: [
      "If skin contacts toxic chemicals: strip contaminated clothing immediately and rinse body under emergency shower."
    ],
    whenToEvacuate: "Evacuate when factory siren sounds continuous emergency warble or police loudspeakers issue hazardous vapor alert.",
    emergencyKit: ["Respirator mask", "Duct tape & plastic sheet", "Saline eyewash", "Sealed water cans"],
    officialAlertAgency: "Petroleum & Explosives Safety Organization (PESO), NDRF & State Pollution Control Board"
  },
  {
    id: "gas-leak",
    name: "Gas Leakage",
    categoryType: "technological",
    categoryLabel: "Hazmat",
    iconName: "Flame",
    tagline: "LPG, CNG, ammonia, or chlorine pipeline rupture and vapor accumulation",
    description: "Uncontrolled discharge of flammable or asphyxiating gases from pipelines, storage spheres, or domestic cylinders.",
    severityLevel: "critical",
    dos: [
      "Evacuate the premises immediately and warn all occupants along the way.",
      "Open all external doors and windows if safe to do so before exiting.",
      "Turn off the main pipeline gas meter valve or cylinder regulator from the outside.",
      "Call the emergency gas helpline (1906 for LPG) or Fire Brigade (101) from a safe distance outside."
    ],
    donts: [
      "Do not operate any electrical switches, doorbells, or light fixtures (a single spark can trigger explosion).",
      "Do not use mobile phones or flashlights inside the gas-concentrated zone.",
      "Do not light matches, incense, or gas stoves to test for leaks."
    ],
    preparedness: [
      "Install certified LPG/CNG gas leak detector alarms near floor level (for LPG) or ceiling level (for PNG/CNG).",
      "Replace domestic rubber gas hoses (Suraksha pipes) every 3 years."
    ],
    emergencyGuidance: [
      "Check for leaks using soapy water solution on joints (bubbling indicates leak). Never use open flames."
    ],
    whenToEvacuate: "Evacuate the building immediately if sulfur/rotten-egg odor (ethyl mercaptan) is detected.",
    emergencyKit: ["Soapy water spray", "Non-sparking brass wrench", "Chemical glow stick", "Whistle"],
    officialAlertAgency: "National Fire Service, PESO & City Gas Distribution Emergency Cell"
  },
  {
    id: "industrial-accident",
    name: "Industrial Accident",
    categoryType: "technological",
    categoryLabel: "Industrial",
    iconName: "Factory",
    tagline: "Boiler explosion, structural failure, and hazardous plant disaster",
    description: "Catastrophic mechanical, thermal, or operational failure within manufacturing, refining, or processing facilities.",
    severityLevel: "high",
    dos: [
      "Follow factory site emergency evacuation routes to the designated open assembly point.",
      "Account for all team members during roll-call muster.",
      "Cooperate with factory Safety Officers and industrial emergency response teams (ERT).",
      "Provide immediate first-aid trauma support to blast and burn victims."
    ],
    donts: [
      "Do not re-enter hazardous industrial sheds without certified Self-Contained Breathing Apparatus (SCBA).",
      "Do not crowd factory entry gates; keep corridors completely open for fire tenders and ambulances.",
      "Do not operate machinery without specialized hazardous area clearance."
    ],
    preparedness: [
      "Participate actively in quarterly factory mock safety drills and fire-fighting demonstrations.",
      "Keep personal protective equipment (PPE: hard hat, safety boots, safety glasses) in optimal condition."
    ],
    emergencyGuidance: [
      "Operate manual fire call points (MCP) and automated plant emergency shutdown (ESD) switches."
    ],
    whenToEvacuate: "Evacuate shop floors immediately upon audible siren trip or automated smoke detection.",
    emergencyKit: ["Burn gel dressing", "Emergency breathing hood", "Reflective safety vest", "Multi-gas monitor"],
    officialAlertAgency: "Directorate General Factory Advice Service and Labour Institutes (DGFASLI) & DISH"
  },
  {
    id: "nuclear-radiological",
    name: "Nuclear / Radiological Emergency",
    categoryType: "technological",
    categoryLabel: "Radiological",
    iconName: "Radio",
    tagline: "Ionizing radiation dispersion, reactor containment breach, or dirty bomb",
    description: "Accidental release of radioactive radionuclides or radiation exposure exceeding regulatory safety thresholds.",
    severityLevel: "critical",
    dos: [
      "GET INSIDE: Take shelter in a concrete masonry building or basement (stone/concrete blocks ionizing radiation).",
      "STAY INSIDE: Seal all windows, ventilation louvers, and air conditioning intakes.",
      "STAY TUNED: Follow Atomic Energy Regulatory Board (AERB) and NDMA directives via emergency broadcast.",
      "Remove outer clothing and seal in a plastic bag to discard surface radioactive dust.",
      "Take potassium iodide (KI) tablets ONLY if officially instructed by public health authorities."
    ],
    donts: [
      "Do not consume open reservoir water, unwashed leafy vegetables, or fresh milk from the exclusion zone.",
      "Do not touch suspicious unshielded industrial radioactive radiography sources or metal capsules.",
      "Do not leave designated concrete shelter until radiation monitoring teams declare the sector safe."
    ],
    preparedness: [
      "Understand the 16-km emergency planning zone (EPZ) protocol for nuclear power plants.",
      "Maintain a 72-hour supply of sealed canned food and bottled water."
    ],
    emergencyGuidance: [
      "Take a thorough shower with soap and warm water without scrubbing or scratching the skin."
    ],
    whenToEvacuate: "Evacuate strictly along designated radiological green corridors as coordinated by DAE and SDRF.",
    emergencyKit: ["Radiation dosimeter / survey card", "Potassium Iodide (if prescribed)", "Sealed food rations", "HEPA dust masks"],
    officialAlertAgency: "Atomic Energy Regulatory Board (AERB) & Bhabha Atomic Research Centre (BARC)"
  },
  {
    id: "epidemic-biological",
    name: "Biological Disaster / Epidemic",
    categoryType: "biological",
    categoryLabel: "Public Health",
    iconName: "Activity",
    tagline: "Pathogen outbreak, pandemic surge, and contagious infectious disease",
    description: "Rapid transmission of virulent viral, bacterial, or biological agents causing high morbidity across human or animal populations.",
    severityLevel: "critical",
    dos: [
      "Practice stringent hand hygiene: wash hands with soap and water for 20 seconds or use 70% alcohol sanitizers.",
      "Wear certified multi-layer masks (N95/FFP2) in crowded or enclosed healthcare settings.",
      "Isolate immediately upon exhibiting symptomatic signs of fever, respiratory distress, or rash.",
      "Complete recommended national vaccination schedules and booster doses.",
      "Maintain proper indoor ventilation by keeping windows open to facilitate air exchange."
    ],
    donts: [
      "Do not self-medicate with unprescribed broad-spectrum antibiotics or unverified remedies.",
      "Do not spit in public places or cough without covering nose and mouth with elbow crease.",
      "Do not visit crowded commercial zones during active containment zone restrictions.",
      "Do not spread disinformation regarding disease transmission or vaccine safety."
    ],
    preparedness: [
      "Keep a family medicine cabinet with pulse oximeter, digital thermometer, and basic fever medications.",
      "Follow National Centre for Disease Control (NCDC) and Integrated Disease Surveillance Programme (IDSP) bulletins."
    ],
    emergencyGuidance: [
      "Seek emergency hospital admission if oxygen saturation drops below 94% or breathing becomes labored."
    ],
    whenToEvacuate: "Isolate to designated infectious disease hospital wards upon physician diagnosis.",
    emergencyKit: ["N95 masks", "Hand sanitizer", "Digital thermometer", "Pulse oximeter", "Disinfectant wipes"],
    officialAlertAgency: "National Centre for Disease Control (NCDC) & ICMR"
  },
  {
    id: "dam-failure",
    name: "Dam Failure",
    categoryType: "technological",
    categoryLabel: "Hydrological",
    iconName: "Waves",
    tagline: "Structural dam breach, catastrophic spillway discharge, and wall collapse",
    description: "Catastrophic breach or overtopping of a major reservoir embankment resulting in high-velocity downstream inundation.",
    severityLevel: "critical",
    dos: [
      "Evacuate downstream river basins immediately when dam authorities sound the emergency siren.",
      "Move directly to high hilltops or elevated ground perpendicular to the river channel.",
      "Heed CWC Dam Safety Organization bulletins and reservoir gate discharge notifications.",
      "Keep essential emergency supplies and life jackets readily accessible."
    ],
    donts: [
      "Do not stop along downstream riverbanks to watch high-volume spillway water releases.",
      "Do not cross low-lying bridges, causeways, or culverts downstream of a stressed dam.",
      "Do not return to the floodplain until dam engineers confirm structural stabilization."
    ],
    preparedness: [
      "Review the downstream inundation map (Dam Emergency Action Plan - EAP) for your district.",
      "Identify high-elevation assembly grounds outside the 100-year flood zone."
    ],
    emergencyGuidance: [
      "If caught in surge waters, climb robust concrete structures or anchor to deep-rooted mature trees."
    ],
    whenToEvacuate: "Evacuate the downstream river valley immediately upon Dam Alert Stage 3 (red emergency siren).",
    emergencyKit: ["Life jacket", "Inflatable float", "Waterproof flashlight", "First-aid kit"],
    officialAlertAgency: "Central Water Commission (Dam Safety Organization) & State Irrigation Dept"
  },
  {
    id: "urban-fire",
    name: "Urban Fire",
    categoryType: "man-made",
    categoryLabel: "Fire Safety",
    iconName: "Flame",
    tagline: "Commercial building fires, residential blaze, and electrical short-circuits",
    description: "Uncontrolled combustion within residential high-rises, commercial malls, or dense urban settlement clusters.",
    severityLevel: "high",
    dos: [
      "CRAWL LOW under smoke: Clean breathable air is located within 30 to 60 cm of the floor.",
      "Check door handles with the back of your hand; if hot, do not open, use an alternate escape route.",
      "Shout 'FIRE!' loudly to alert all building occupants and trigger the building fire alarm.",
      "Use fire staircases to exit (always close doors behind you to slow fire spread).",
      "Remember PASS for fire extinguisher operation: Pull pin, Aim nozzle, Squeeze handle, Sweep side-to-side."
    ],
    donts: [
      "Do not use elevators or lifts under any circumstances during a building fire.",
      "Do not re-enter a burning building to retrieve personal valuables or pets.",
      "Do not jump from upper floors of multi-story buildings; await Fire Brigade aerial snorkel rescue."
    ],
    preparedness: [
      "Install smoke alarms on every level of the house and test them monthly.",
      "Ensure building fire escape stairs and corridors are completely clear of stored junk and locked gates."
    ],
    emergencyGuidance: [
      "If clothing catches fire: STOP, DROP, and ROLL immediately to smother the flames."
    ],
    whenToEvacuate: "Evacuate the building immediately upon hearing the fire alarm or detecting smoke.",
    emergencyKit: ["ABC Fire extinguisher", "Fire escape smoke hood", "Woolen emergency blanket", "Torch"],
    officialAlertAgency: "National Fire Service & State Directorate of Fire and Emergency Services"
  },
  {
    id: "building-collapse",
    name: "Building Collapse",
    categoryType: "man-made",
    categoryLabel: "Structural",
    iconName: "Building",
    tagline: "Structural failure, foundation cave-in, and masonry collapse",
    description: "Sudden structural failure of multi-story residential or commercial buildings due to illegal construction, aging, or foundation damage.",
    severityLevel: "critical",
    dos: [
      "Evacuate immediately if you notice severe wall fissures, popping noises, or jamming doors and windows.",
      "If trapped, take shelter under reinforced furniture or adjacent to solid load-bearing pillars (Triangle of Life).",
      "Cover your nose and mouth with clothing to prevent inhaling concrete dust.",
      "Tap rhythmically on metal pipes, beams, or walls to signal NDRF urban search & rescue (USAR) acoustic sensors."
    ],
    donts: [
      "Do not use elevators if building structural distress is observed.",
      "Do not ignite matchsticks or lighters in case of ruptured gas lines under the rubble.",
      "Do not shout continuously in dust-filled voids; tap objects to preserve stamina and oxygen."
    ],
    preparedness: [
      "Conduct regular structural audits for buildings older than 30 years through certified structural engineers.",
      "Never remove load-bearing columns or shear walls during interior remodeling."
    ],
    emergencyGuidance: [
      "Signal search canines and acoustic geophones by tapping three distinct knocks every few minutes."
    ],
    whenToEvacuate: "Evacuate immediately upon emergence of structural shear cracks wider than 5mm.",
    emergencyKit: ["Whistle", "Dust mask", "LED torch", "Heavy work gloves"],
    officialAlertAgency: "NDRF Urban Search & Rescue (USAR) & Municipal Corporation Building Cell"
  },
  {
    id: "road-accident",
    name: "Road Accident",
    categoryType: "man-made",
    categoryLabel: "Transportation",
    iconName: "AlertTriangle",
    tagline: "Highway collisions, multi-vehicle pileups, and vehicular trauma",
    description: "Vehicular crashes on national highways, expressways, or urban corridors resulting in acute polytrauma and hazardous wreckage.",
    severityLevel: "high",
    dos: [
      "Ensure personal safety first: park safely, switch on hazard lights, and place reflective warning triangles 50m behind.",
      "Call emergency ambulance 108/112 and Highway Patrol immediately with exact highway milestone coordinates.",
      "Check victim's Airway, Breathing, and Circulation (ABC) and apply direct pressure on bleeding wounds.",
      "Protect the Good Samaritan: Indian law provides full legal immunity for citizens assisting accident victims."
    ],
    donts: [
      "Do not move unconscious victims with suspected spinal/neck injuries unless there is imminent fire risk.",
      "Do not give water or food to an unconscious or drowsy accident victim (risk of airway aspiration).",
      "Do not remove helmets from injured two-wheeler riders without proper cervical collar stabilization.",
      "Do not crowd the crash site or obstruct incoming ambulances and emergency cranes."
    ],
    preparedness: [
      "Always wear three-point seatbelts in cars and ISI-certified helmets on two-wheelers.",
      "Keep a comprehensive vehicular first-aid trauma kit and reflective warning triangle in your vehicle trunk."
    ],
    emergencyGuidance: [
      "Perform CPR at 100-120 chest compressions per minute if the victim is unresponsive with no normal breathing."
    ],
    whenToEvacuate: "Extract victims carefully only if vehicle is in danger of fire, fuel explosion, or submerged in water.",
    emergencyKit: ["Pressure bandages", "Tourniquet", "Reflective safety triangle", "Seatbelt cutter & glass breaker"],
    officialAlertAgency: "National Highways Authority of India (NHAI) & Highway Police"
  },
  {
    id: "railway-accident",
    name: "Railway Accident",
    categoryType: "man-made",
    categoryLabel: "Transportation",
    iconName: "Train",
    tagline: "Train derailment, collision, or level-crossing emergency",
    description: "Derailment, track obstruction, or collision involving passenger or freight trains on railway networks.",
    severityLevel: "critical",
    dos: [
      "Pull the emergency alarm chain (ACP) if an active fire or severe axle grinding noise is detected.",
      "Hold on firmly to berth handles and brace your body if sudden emergency braking occurs.",
      "Exit coaches through emergency windows or vestibules after train comes to a complete standstill.",
      "Help elderly passengers and children disembark carefully onto the trackside ballast.",
      "Report accident to Indian Railways emergency helpline 139."
    ],
    donts: [
      "Do not touch overhead 25kV traction wires or fallen pantograph cables.",
      "Do not walk across adjacent active tracks where high-speed trains may be approaching.",
      "Do not jump off a moving or decelerating train carriage."
    ],
    preparedness: [
      "Note the location of emergency escape window hammers and fire extinguishers in the coach vestibule.",
      "Avoid traveling on train footboards or leaning out of open doors."
    ],
    emergencyGuidance: [
      "Break emergency window glass using the red-handled hammer located near window bays."
    ],
    whenToEvacuate: "Evacuate coaches immediately if smoke, fire, or acute coach tilting is observed.",
    emergencyKit: ["First-aid supplies", "Torch", "Whistle", "Personal identity documents"],
    officialAlertAgency: "Indian Railways (Helpline 139) & Commission of Railway Safety (CRS)"
  },
  {
    id: "air-accident",
    name: "Air Accident",
    categoryType: "man-made",
    categoryLabel: "Transportation",
    iconName: "Plane",
    tagline: "Aviation crash, emergency landing, or runway excursion",
    description: "In-flight mechanical failure, mid-air emergency, or crash landing involving civil or commercial aircraft.",
    severityLevel: "critical",
    dos: [
      "Adopt the BRACE POSITION: Bend forward, place head against the forward seatback, and hold ankles.",
      "Listen intently to flight crew emergency safety briefings and count seat rows to the nearest exit.",
      "Put on your own oxygen mask first before attempting to assist children or fellow passengers.",
      "Evacuate aircraft via inflatable slides immediately when instructed; leave ALL hand luggage behind.",
      "Move at least 200 meters upwind of the aircraft after sliding down to avoid fuel explosion risks."
    ],
    donts: [
      "Do not stop to retrieve carry-on luggage, laptop bags, or overhead baggage during emergency evacuation.",
      "Do not inflate life jackets inside the aircraft cabin (inflate only at the door threshold to avoid trapping).",
      "Do not wear high heels on emergency inflatable evacuation slides (causes slide puncturing)."
    ],
    preparedness: [
      "Review the safety briefing card in the seat pocket on every flight.",
      "Keep seatbelt fastened snugly across hips throughout the flight duration."
    ],
    emergencyGuidance: [
      "Follow floor-level emergency escape path lighting if cabin is filled with smoke."
    ],
    whenToEvacuate: "Evacuate down slides immediately upon captain or cabin crew command 'EVACUATE, EVACUATE'.",
    emergencyKit: ["Passport pouch", "Prescription medications", "Comfortable slip-on shoes"],
    officialAlertAgency: "Directorate General of Civil Aviation (DGCA) & Aircraft Accident Investigation Bureau"
  },
  {
    id: "boat-accident",
    name: "Maritime / Boat Accident",
    categoryType: "man-made",
    categoryLabel: "Maritime",
    iconName: "Anchor",
    tagline: "Ferry capsize, maritime collision, and vessel swamping",
    description: "Capsizing, swamping, or hull breach of river ferries, fishing trawlers, or maritime passenger vessels.",
    severityLevel: "high",
    dos: [
      "Fasten certified life jackets properly before boarding any river ferry or boat.",
      "Follow the master/captain's instructions and assemble at designated muster stations.",
      "If vessel is capsizing, jump clear off the higher side (windward side) away from the hull.",
      "Adopt the HELP position (Heat Escape Lessening Posture) in water to delay hypothermia.",
      "Signal maritime search aircraft with whistles, reflective mirrors, or distress flares."
    ],
    donts: [
      "Do not board overcrowded ferries exceeding certified passenger capacity.",
      "Do not discard life jacket while in the water, even if you are a skilled swimmer.",
      "Do not board river boats during heavy monsoon swells or cyclonic squall warnings."
    ],
    preparedness: [
      "Verify that lifebuoys, life rafts, and fire extinguishers are present on the vessel before departure.",
      "Ensure mobile phone is stored in an airtight waterproof floating pouch."
    ],
    emergencyGuidance: [
      "Huddle together in groups in water to conserve body heat and present a larger visual target for Coast Guard helicopters."
    ],
    whenToEvacuate: "Abandon ship only when the vessel master issues the official abandon-ship order.",
    emergencyKit: ["Life jacket with whistle and light", "Waterproof dry-bag", "Thermal emergency foil blanket"],
    officialAlertAgency: "Indian Coast Guard & Directorate General of Shipping"
  },
  {
    id: "stampede",
    name: "Stampede / Crowd Disaster",
    categoryType: "man-made",
    categoryLabel: "Crowd Safety",
    iconName: "Users",
    tagline: "Mass crowd crush, surge dynamics, and pedestrian trampling",
    description: "High-density crowd pressure surges resulting in compressive asphyxia, tripping, and mass trampling.",
    severityLevel: "critical",
    dos: [
      "Stay on your feet at all costs and move with the natural flow of the crowd (never resist the surge).",
      "Adopt the BOXER STANCE: Hold your arms and forearms up against your chest to protect lungs and ribs.",
      "Move diagonally toward the edge of the crowd where density is lower.",
      "Keep eyes open for emergency exit signage and open side corridors.",
      "If someone falls, immediately work with others to haul them back to their feet."
    ],
    donts: [
      "Do not push, shove, or fight against the crowd direction (momentum will overpower you).",
      "Do not bend down to pick up dropped phones, wallets, or shoes (bending down in a crowd surge is lethal).",
      "Do not scream or shout unnecessarily; conserve precious oxygen.",
      "Do not lean against temporary barricades, metal railings, or glass walls that can collapse under crowd pressure."
    ],
    preparedness: [
      "Identify all primary and emergency exits whenever entering major pilgrimage sites, stadiums, or concerts.",
      "Establish a pre-arranged family rendezvous point outside the venue in case of crowd separation."
    ],
    emergencyGuidance: [
      "If you fall: curl into a fetal position on your left side, tuck knees to chest, and interlock hands over the back of your head."
    ],
    whenToEvacuate: "Exit crowd zones immediately when body-to-body contact prevents free movement of your arms.",
    emergencyKit: ["Whistle", "Comfortable lace-up footwear", "Emergency contact card in pocket"],
    officialAlertAgency: "National Disaster Management Authority (Crowd Management Cell) & State Police"
  },
  {
    id: "terror-security",
    name: "Terror / Security Emergency",
    categoryType: "man-made",
    categoryLabel: "Security",
    iconName: "ShieldAlert",
    tagline: "Active armed attack, improvised explosive device (IED), or hostage incident",
    description: "Hostile armed assault, explosive detonation, or security threat targeting public infrastructure and civilians.",
    severityLevel: "critical",
    dos: [
      "RUN: If there is an accessible escape path, evacuate immediately without gathering personal belongings.",
      "HIDE: If escape is impossible, find a secure room, lock and barricade the door with heavy furniture.",
      "Silence all mobile phones completely (disable vibration mode) and turn off all lights and displays.",
      "FIGHT: As an absolute last resort when your life is in imminent danger, act with maximum physical aggression to disarm the attacker.",
      "When security forces arrive: keep hands visible, empty, and raised with fingers spread; follow commands strictly."
    ],
    donts: [
      "Do not touch, poke, or move unattended bags, parcels, or suspicious wired objects (report to 112).",
      "Do not peek around corners or look through glass doors during an active attack.",
      "Do not run toward armed commandos or make sudden aggressive movements.",
      "Do not post real-time locations or movements of security forces on social media."
    ],
    preparedness: [
      "Memorize national emergency assistance numbers (112 National Emergency, 100 Police).",
      "Maintain situational awareness of surroundings and emergency exits in public transportation hubs."
    ],
    emergencyGuidance: [
      "If an explosion occurs: drop prone to the floor face down, cover head with hands, and open mouth slightly to equalize blast pressure on eardrums."
    ],
    whenToEvacuate: "Evacuate immediately away from gunfire sounds if a clear, unobstructed exit path is available.",
    emergencyKit: ["Tourniquet", "Emergency trauma gauze", "Compact flashlight"],
    officialAlertAgency: "National Security Guard (NSG), State Anti-Terrorism Squad (ATS) & Central Armed Police"
  },
  {
    id: "oil-spill",
    name: "Oil Spill",
    categoryType: "environmental",
    categoryLabel: "Ecological",
    iconName: "Droplet",
    tagline: "Crude oil discharge, marine slicks, and coastal hydrocarbon contamination",
    description: "Accidental discharge of liquid petroleum hydrocarbons into marine environments, estuaries, or coastal habitats.",
    severityLevel: "high",
    dos: [
      "Stay away from contaminated beaches and intertidal zones where volatile hydrocarbon fumes linger.",
      "Report oiled marine wildlife (turtles, seabirds, dolphins) to State Forest Wildlife rescue helplines.",
      "Cooperate with Indian Coast Guard containment booms and skimmer deployment teams.",
      "Wear certified nitrile gloves and organic vapor respirators if participating in authorized volunteer cleanup."
    ],
    donts: [
      "Do not consume fish, crabs, or seafood caught in or near oil slick contamination zones.",
      "Do not attempt to clean oiled wildlife with household detergents without professional wildlife veterinary supervision.",
      "Do not ignite open flames or discard matches near oil-coated coastlines."
    ],
    preparedness: [
      "Review the National Oil Spill Disaster Contingency Plan (NOS-DCP) protocols.",
      "Equip coastal ports with ready-to-deploy absorbent containment booms and skimmers."
    ],
    emergencyGuidance: [
      "If oil contacts skin: wash immediately with vegetable oil followed by warm soap and water; avoid toxic solvents."
    ],
    whenToEvacuate: "Evacuate coastal fishing settlements if volatile hydrocarbon fumes cause severe dizziness or nausea.",
    emergencyKit: ["Organic vapor respirator", "Heavy chemical nitrile gloves", "Protective Tyvek suit", "Safety boots"],
    officialAlertAgency: "Indian Coast Guard (Central Coordinating Authority for Oil Spills)"
  },
  {
    id: "environmental-pollution",
    name: "Environmental Pollution",
    categoryType: "environmental",
    categoryLabel: "Environmental",
    iconName: "Wind",
    tagline: "Severe smog episodes, PM2.5 air pollution spikes, and industrial effluent release",
    description: "Acute degradation of ambient air, ground water, or soil quality exceeding hazardous National Ambient Air Quality Standards.",
    severityLevel: "high",
    dos: [
      "Check daily Air Quality Index (AQI) forecasts via CPCB SAFAR and Sameer mobile apps.",
      "Use certified N95/N99 HEPA respirators when outdoor AQI crosses 'Severe' (AQI > 400).",
      "Operate indoor HEPA air purifiers with windows sealed during winter smog inversion episodes.",
      "Use public electric transit and carpooling to curb local vehicular emissions.",
      "Report illegal waste burning, industrial smoke stacks, and construction dust to CPCB helpline."
    ],
    donts: [
      "Do not burn dry leaves, plastic waste, crop stubble, or municipal trash in the open.",
      "Do not perform strenuous outdoor jogging or morning exercises when AQI is in the 'Severe' category.",
      "Do not use unverified cloth bandanas (they do not filter sub-micron PM2.5 particulates)."
    ],
    preparedness: [
      "Plant air-purifying indoor plants such as Snake Plant, Areca Palm, and Money Plant.",
      "Keep HEPA air purifier replacement filters and N95 masks stocked before onset of winter."
    ],
    emergencyGuidance: [
      "For respiratory distress or severe asthma exacerbation: use prescribed bronchodilator inhalers and consult a physician."
    ],
    whenToEvacuate: "Vulnerable individuals with chronic COPD or cardiovascular disease should temporarily relocate during peak winter smog spikes.",
    emergencyKit: ["N95 respirators", "Pulse oximeter", "Saline nasal spray", "Prescription inhalers"],
    officialAlertAgency: "Central Pollution Control Board (CPCB) & SAFAR (MoES)"
  },
  {
    id: "deforestation",
    name: "Deforestation / Environmental Degradation",
    categoryType: "environmental",
    categoryLabel: "Ecological",
    iconName: "Trees",
    tagline: "Canopy loss, soil desertification, and watershed destruction",
    description: "Large-scale clearance of forest biomes leading to biodiversity collapse, microclimate shifts, and severe erosion.",
    severityLevel: "moderate",
    dos: [
      "Participate actively in native tree afforestation drives (Miyawaki urban forests and community social forestry).",
      "Adopt sustainable soil conservation practices: contour bunding, agroforestry, and terracing.",
      "Protect local community sacred groves (Devrais) and natural catchment forests.",
      "Report illegal timber logging and encroachment into Protected Forest Reserves to forest vigilance teams."
    ],
    donts: [
      "Do not clear catchment forests near river source springs and mountain slopes.",
      "Do not use single-use forest timber products without FSC sustainability certification.",
      "Do not disrupt natural wildlife corridors or clear forest buffer strips."
    ],
    preparedness: [
      "Promote community joint forest management (JFM) and Van Panchayat initiatives.",
      "Integrate agro-forestry with indigenous fruit and nitrogen-fixing timber species."
    ],
    emergencyGuidance: [
      "Erect silt fences and stone check dams across eroded gullies to prevent severe topsoil loss."
    ],
    whenToEvacuate: "Not applicable; long-term ecological restoration required.",
    emergencyKit: ["Sapling planting tools", "Soil testing kit", "Contour leveler"],
    officialAlertAgency: "Ministry of Environment, Forest and Climate Change (MoEFCC) & Forest Survey of India"
  },
  {
    id: "mine-disaster",
    name: "Mine Disaster",
    categoryType: "technological",
    categoryLabel: "Mining Safety",
    iconName: "Pickaxe",
    tagline: "Shaft collapse, methane explosion, mine inundation, or toxic gas buildup",
    description: "Subsurface tunnel collapse, methane gas explosion, coal seam fire, or underground water inundation in mining shafts.",
    severityLevel: "critical",
    dos: [
      "Equip and verify Self-Contained Self-Rescuer (SCSR) breathing apparatus before entering underground shafts.",
      "Follow designated mine emergency escape intake airways towards the hoisting shaft.",
      "Monitor multi-gas detectors constantly for methane (firedamp), carbon monoxide (afterdamp), and oxygen deficiency.",
      "Seek designated underground Mine Refuge Chambers equipped with independent oxygen and communication lines."
    ],
    donts: [
      "Do not carry unapproved matchsticks, lighters, or non-flameproof electrical equipment underground.",
      "Do not tamper with mine ventilation brattice curtains or auxiliary exhaust fans.",
      "Do not enter old, unventilated abandoned mining galleries without certified gas testing."
    ],
    preparedness: [
      "Conduct regular mock underground mine evacuation drills and rescue team practices.",
      "Maintain telemetry-linked methane monitoring sensors across all coal faces."
    ],
    emergencyGuidance: [
      "If trapped behind a collapse: retreat to a ventilated refuge bay, build a stone barricade to keep out noxious gases, and tap on compressed air pipes."
    ],
    whenToEvacuate: "Evacuate shafts immediately when methane concentration exceeds 1.25% or acoustic seismic sensors detect roof strata failure.",
    emergencyKit: ["SCSR breathing apparatus", "Cap lamp", "Multi-gas detector", "Miner's whistle"],
    officialAlertAgency: "Directorate General of Mines Safety (DGMS) & Coal India Safety Board"
  },
  {
    id: "severe-storm",
    name: "Severe Storm",
    categoryType: "natural",
    categoryLabel: "Meteorological",
    iconName: "Wind",
    tagline: "Gale squalls, intense convective cells, and downbursts",
    description: "High-intensity atmospheric disturbance accompanied by violent winds, torrential precipitation, and structural damage.",
    severityLevel: "high",
    dos: [
      "Stay indoors in a centrally located room on the lowest floor of your home.",
      "Close and latch all storm shutters, external doors, and garage gates firmly.",
      "Park motor vehicles inside garages or away from overhanging trees.",
      "Keep portable emergency lights and power banks fully charged."
    ],
    donts: [
      "Do not stand near exterior glass windows or translucent skylights.",
      "Do not venture out on rooftops to adjust television antennas or solar panels during the storm.",
      "Do not drive high-profile trucks or vans across open bridges in extreme crosswinds."
    ],
    preparedness: [
      "Inspect roof fasteners and replace rusted metal roofing screws with storm-rated washers.",
      "Monitor IMD Doppler weather radar alerts."
    ],
    emergencyGuidance: [
      "If structural roof failure occurs, take cover under heavy beds or solid dining tables."
    ],
    whenToEvacuate: "Evacuate kuccha structures if storm winds exceed 80 km/h.",
    emergencyKit: ["High-power torch", "First-aid kit", "Battery-operated radio", "Waterproof poncho"],
    officialAlertAgency: "India Meteorological Department (IMD Weather Radar Grid)"
  },
  {
    id: "dust-storm",
    name: "Dust Storm",
    categoryType: "natural",
    categoryLabel: "Meteorological",
    iconName: "CloudFog",
    tagline: "Andhi wall, airborne particulate suspension, and zero visibility",
    description: "Turbulent meteorological phenomenon wherein strong convective winds lift large quantities of sand and dust into a towering wall.",
    severityLevel: "moderate",
    dos: [
      "Pull vehicles completely off the paved roadway, shift to park, turn off headlights, and keep foot off brake pedal.",
      "Stay inside closed vehicles or airtight buildings with all AC units switched to recirculate mode.",
      "Wear wraparound safety goggles and a tight N95 mask to shield eyes and lungs from abrasive silica dust.",
      "Use artificial eye drops to flush sand particles from eyes after the storm subsides."
    ],
    donts: [
      "Do not drive through an approaching dense dust wall (visibility drops to zero in seconds).",
      "Do not leave vehicle lights on while parked on the shoulder (trailing drivers may follow your lights and collide).",
      "Do not rub your eyes if sand particles enter (flush with clean water to avoid corneal abrasions)."
    ],
    preparedness: [
      "Maintain airtight rubber seals on home doors and window frames in arid and semi-arid zones.",
      "Keep dust-protective goggles and N95 masks stored in vehicle glove boxes."
    ],
    emergencyGuidance: [
      "If caught outdoors: seek shelter on the leeward side of a solid structure, cover head with cloth, and shield face."
    ],
    whenToEvacuate: "Pull over immediately when approaching dust wall reduces visibility to under 100 meters.",
    emergencyKit: ["Airtight goggles", "N95 masks", "Eye wash solution", "Water bottle"],
    officialAlertAgency: "IMD Western Regional Division & State Disaster Management"
  },
  {
    id: "coastal-flooding",
    name: "Coastal Flooding",
    categoryType: "natural",
    categoryLabel: "Oceanographic",
    iconName: "Waves",
    tagline: "Astronomical spring tides, storm surge, and coastal sea inundation",
    description: "Inundation of low-elevation coastal lands driven by high astronomical spring tides combined with storm surge winds.",
    severityLevel: "high",
    dos: [
      "Move to higher ground at least 1 km inland during high astronomical spring tide warnings.",
      "Deploy sandbags along seaward doorways and basement vents to minimize seawater ingress.",
      "Anchor small boats and marine craft to high-elevation mooring bollards.",
      "Rinse garden soils and borewells after seawater retreat to manage salinity intrusion."
    ],
    donts: [
      "Do not walk or drive through saltwater surges (seawater is corrosive to electrical circuitry and vehicle underbodies).",
      "Do not enter coastal salt pans, estuaries, or low-lying mangrove zones during tidal surge hours.",
      "Do not drink water from shallow coastal borewells following seawater intrusion."
    ],
    preparedness: [
      "Support preservation and restoration of coastal mangrove biosheilds and sand dune vegetation.",
      "Install one-way backflow prevention check valves on coastal stormwater outlets."
    ],
    emergencyGuidance: [
      "Follow INCOIS Ocean State Forecasts (OSF) and Swell Surge alerts."
    ],
    whenToEvacuate: "Evacuate low-lying coastal villages when INCOIS predicts storm surge heights exceeding 2.0 meters.",
    emergencyKit: ["Waterproof boots", "Packaged drinking water", "Emergency lights", "Plastic sheet rolls"],
    officialAlertAgency: "INCOIS (Ocean State Forecast Division) & IMD Marine Wing"
  },
  {
    id: "flash-flood",
    name: "Flash Flood",
    categoryType: "natural",
    categoryLabel: "Hydrological",
    iconName: "CloudRain",
    tagline: "Cloudburst runoff, sudden violent gully torrents, and rapid surge",
    description: "Rapid, violent flood wave occurring within minutes or hours of intense localized cloudburst rainfall or dam failure.",
    severityLevel: "critical",
    dos: [
      "CLIMB TO HIGH GROUND IMMEDIATELY upon hearing the roar of rushing water or seeing water level rise.",
      "Abandon vehicles instantly if they stall in rising water (vehicles can be swept away in just 30 cm of moving water).",
      "Stay away from dry riverbeds (nullahs), ravines, and storm drains during monsoon cloudburst conditions.",
      "Warn downstream communities if you observe sudden damming or mud choking in upper mountain streams."
    ],
    donts: [
      "Do not attempt to drive or walk across flooded dip-causeways or submerged bridges.",
      "Do not camp, park vehicles, or build temporary shelters inside dry mountain river valleys.",
      "Do not underestimate the power of moving water: 15 cm of moving water can knock down an adult."
    ],
    preparedness: [
      "Understand the flash flood susceptibility index of your local mountain watershed.",
      "Monitor IMD Flash Flood Guidance System (FFGS) alerts for your district."
    ],
    emergencyGuidance: [
      "If swept into a flash flood: flip onto your back with feet pointing downstream to deflect off rocks and debris until you can grab a tree branch."
    ],
    whenToEvacuate: "Run to higher ground the instant cloudburst thunder is heard or river color turns muddy brown.",
    emergencyKit: ["High-buoyancy life jacket", "Throw-rope", "Waterproof headlamp", "Emergency whistle"],
    officialAlertAgency: "Central Water Commission & IMD Flash Flood Guidance System (FFGS)"
  },
  {
    id: "glof",
    name: "Glacial Lake Outburst Flood",
    categoryType: "natural",
    categoryLabel: "Cryospheric",
    iconName: "Mountain",
    tagline: "Moraine dam breach, catastrophic glacial lake drainage, and valley surge",
    description: "Sudden release of millions of cubic meters of water from high-altitude glacial lakes due to moraine collapse or ice avalanches.",
    severityLevel: "critical",
    dos: [
      "Evacuate high-altitude river valleys immediately upon hearing automated GLOF siren warnings.",
      "Climb valley sidewalls to at least 50 meters above the active riverbed level.",
      "Heed early warnings from ISRO satellite lake volume monitoring and CWC automated water level sensors.",
      "Keep all heavy machinery and construction camps away from high-risk Himalayan river terraces."
    ],
    donts: [
      "Do not build permanent infrastructure, bridges, or hydropower intake works directly in high-risk GLOF corridors.",
      "Do not delay evacuation to pack personal belongings when GLOF acoustic alarms sound.",
      "Do not cross low-lying suspension footbridges spanning glacial river gorges during flood surges."
    ],
    preparedness: [
      "Participate in high-altitude community GLOF evacuation drills organized by NDMA and SDMA.",
      "Support installation of automated early warning sirens and siphoning systems on vulnerable moraine dams."
    ],
    emergencyGuidance: [
      "Follow designated uphill evacuation trails marked with reflective orange GLOF Safe Route markers."
    ],
    whenToEvacuate: "Evacuate the valley immediately when upstream acoustic sensor stations trigger GLOF Level-3 emergency alerts.",
    emergencyKit: ["Satellite communicator / emergency beacon", "High-altitude winter gear", "Waterproof trauma kit"],
    officialAlertAgency: "National Disaster Management Authority (GLOF Mission) & CWC Hydro-Net"
  },
  {
    id: "man-made-disaster",
    name: "Man-Made Disaster",
    categoryType: "man-made",
    categoryLabel: "Civil Emergency",
    iconName: "AlertOctagon",
    tagline: "Urban infrastructure collapse, arson, civil disturbance, or toxic spills",
    description: "Disasters caused directly by human negligence, engineering errors, deliberate malicious acts, or civil unrest.",
    severityLevel: "high",
    dos: [
      "Follow official verified directives from district civil administration and emergency services.",
      "Stay calm and avoid forwarding unverified provocative social media messages.",
      "Keep emergency communications channels (112) clear for life-threatening calls.",
      "Cooperate with law enforcement, civil defense volunteers, and medical triage teams."
    ],
    donts: [
      "Do not gather in large curious spectator crowds near active disaster or crime scenes.",
      "Do not spread fake rumors, panic videos, or inflammatory speech.",
      "Do not touch suspicious unattended objects or interfere with forensic evidence."
    ],
    preparedness: [
      "Maintain a family disaster contingency communication plan with out-of-state emergency contacts.",
      "Keep duplicate physical and digital copies of all essential citizen identity documents."
    ],
    emergencyGuidance: [
      "Report suspicious activities or emergency incidents immediately to emergency helpline 112."
    ],
    whenToEvacuate: "Evacuate as instructed by district magistrates or public address announcements.",
    emergencyKit: ["Emergency cash", "Identity documents", "First-aid kit", "Mobile power bank"],
    officialAlertAgency: "Ministry of Home Affairs (MHA) & District Disaster Management Authorities"
  },
  {
    id: "multi-hazard-emergency",
    name: "Multi-Hazard Emergency",
    categoryType: "natural",
    categoryLabel: "Complex Crisis",
    iconName: "Layers",
    tagline: "Cascading crises: Earthquake + Flood + Power Grid Failure",
    description: "Simultaneous or compounding disaster events where one primary hazard triggers secondary and tertiary cascading systemic failures.",
    severityLevel: "critical",
    dos: [
      "Prioritize life safety first: address the most immediate life-threatening hazard before secondary risks.",
      "Tune into national multi-hazard emergency broadcasting channels on battery-operated radios.",
      "Conserve critical resources: water, emergency food, medical supplies, and power bank reserves.",
      "Support community mutual-aid teams and assist vulnerable neighbors.",
      "Follow the unified command guidelines issued by the National Emergency Operations Centre (NEOC)."
    ],
    donts: [
      "Do not panic or attempt uncoordinated solo rescue missions in compromised multi-hazard environments.",
      "Do not overload cellular communication networks with voice calls (use short SMS text messages instead).",
      "Do not consume unverified water or food supplies from compromised infrastructure grids."
    ],
    preparedness: [
      "Develop an all-hazards resilient family disaster plan covering power, water, and supply disruptions.",
      "Store at least 7 days of non-perishable survival supplies, medicines, and water purification tablets."
    ],
    emergencyGuidance: [
      "Utilize RAKSHAK-X Multi-Hazard Geospatial Intelligence Grid for authoritative real-time incident status."
    ],
    whenToEvacuate: "Evacuate immediately when unified multi-hazard risk index exceeds Critical Threshold.",
    emergencyKit: ["Comprehensive 7-day survival backpack", "Solar power bank", "Multi-band radio", "Water purification filter", "Trauma kit"],
    officialAlertAgency: "National Emergency Operations Centre (NEOC) & NDMA Command"
  }
];
