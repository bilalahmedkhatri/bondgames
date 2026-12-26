interface PcRequirementsNote {
  heading: string;
  note: string;
  sourceName: string;
  sourceUrl: string;
}

export const pcRequirementsNotes: Partial<Record<string, PcRequirementsNote>> = {
  'monster-hunter-wilds': {
    heading: 'Monster Hunter Wilds PC System Requirements',
    note: 'When comparing PC specs, check the frame-rate target as well as the GPU. Capcom lists its recommended 1080p/60 FPS target with Frame Generation enabled, not at native 60 FPS.',
    sourceName: 'Capcom’s PC specs on Steam',
    sourceUrl: 'https://store.steampowered.com/app/2246340/Monster_Hunter_Wilds/#game_area_sys_req',
  },
  starfield: {
    heading: 'Starfield System Requirements for PC',
    note: 'Check your storage first: Bethesda requires an SSD even at the minimum settings. Free space on a mechanical hard drive does not meet that requirement.',
    sourceName: 'Bethesda’s system requirements on Steam',
    sourceUrl: 'https://store.steampowered.com/app/1716740/Starfield/#game_area_sys_req',
  },
  'ark-survival-ascended': {
    heading: 'ARK: Survival Ascended PC System Requirements',
    note: 'These requirements are for Survival Ascended, not the original ARK: Survival Evolved. Studio Wildcard lists 16 GB of RAM as the minimum and 32 GB in its recommended PC specs; both tiers require an SSD.',
    sourceName: 'Studio Wildcard’s PC specs on Steam',
    sourceUrl: 'https://store.steampowered.com/app/2399830/ARK_Survival_Ascended/#game_area_sys_req',
  },
  'avatar-frontiers-of-pandora': {
    heading: 'Avatar: Frontiers of Pandora System Requirements',
    note: 'For the PC version of Frontiers of Pandora, Ubisoft lists an SSD in both hardware tiers. It tested the minimum specs at the Low graphics preset with FSR 2 in Quality mode.',
    sourceName: 'Ubisoft’s system requirements on Steam',
    sourceUrl: 'https://store.steampowered.com/app/2840770/Avatar_Frontiers_of_Pandora/#game_area_sys_req',
  },
  returnal: {
    heading: 'Returnal PC System Requirements',
    note: 'Returnal on PC supports online co-op with another PC player, but not cross-play with PS5. Check the GPU tier before buying the PC version, even if your system already meets the RAM requirement.',
    sourceName: 'PlayStation’s PC listing on Steam',
    sourceUrl: 'https://store.steampowered.com/app/1649240/Returnal/#game_area_sys_req',
  },
  'silent-hill-2-remake': {
    heading: 'Silent Hill 2 PC Requirements (2024 Remake)',
    note: 'Konami’s minimum PC requirements are for the 2024 remake. The listed target for that tier is 1080p at 30 FPS on Low or Medium settings; use the recommended tier as your reference for 60 FPS at 1080p on Medium.',
    sourceName: 'Konami’s system requirements on Steam',
    sourceUrl: 'https://store.steampowered.com/app/2124490/SILENT_HILL_2/#game_area_sys_req',
  },
  'alan-wake-2': {
    heading: 'Alan Wake 2 System Requirements for PC',
    note: 'Check the current Epic Games Store listing before upgrading for Alan Wake 2. Both its minimum and recommended PC tiers specify an SSD and 16 GB of RAM, but the recommended tier calls for a faster GPU.',
    sourceName: 'Alan Wake 2 PC specs on Epic Games Store',
    sourceUrl: 'https://store.epicgames.com/p/alan-wake-2',
  },
};
