// Central Data Store for Water Management Platform with initial seed data

export const initialPendingRequests = [];

export const initialCommunities = [];

export const initialResidentInvitations = [];

export const initialMeterReadings = [];

export const initialTariffs = {
  tier1LimitLiters: 10000,
  tier1Rate: 0.05, // per liter
  tier2LimitLiters: 20000,
  tier2Rate: 0.08,
  tier3Rate: 0.12,
  sharedAreaApportionmentMethod: "FLAT_COUNT", // "FLAT_COUNT" or "SQ_FEET"
  monthlySharedAreaCost: 12500 // Total shared usage cost
};

export const initialBulkPurchases = [];

export const initialResidentUsage = {
  dailyLogs: [],
  monthlyLogs: []
};

export const initialContactQueries = [];


