import axios from "axios";

const BASE = "/noco-api/api/v3/data/pxleh7p3llnfif4";
const TABLES = {
  games: "mmvd47excbwbt2k",
  plays: "mrz7p30dnttnxb9",
  loans: "m68d3jjinpantsg",
};

const mapRecord = (record) => ({
  Id: record.id ?? record.Id,
  ...(record.fields || record),
});

const listRecords = (table, params = {}) =>
  axios.get(`${BASE}/${table}/records`, { params }).then((response) => {
    const records = response.data?.records || response.data?.list || [];
    return {
      records: records.map(mapRecord),
      hasNext: Boolean(response.data?.next),
    };
  });

const createRecord = (table, fields) =>
  axios.post(`${BASE}/${table}/records`, { fields }).then((response) => {
    const data = response.data;
    const record =
      data?.records?.[0] || data?.record || (data?.id !== undefined ? data : null);
    return record ? mapRecord(record) : {};
  });

const updateRecord = (table, id, fields) =>
  axios.patch(`${BASE}/${table}/records`, { id, fields });

const deleteRecord = (table, id) =>
  axios.delete(`${BASE}/${table}/records`, { data: { id } });

// Game collection
export const listGames = (params = {}) =>
  listRecords(TABLES.games, { pageSize: 1000, ...params }).then(
    ({ records, hasNext }) => ({ games: records, hasNext }),
  );

export const addGame = (fields) => createRecord(TABLES.games, fields);

export const updateGame = (id, fields) => updateRecord(TABLES.games, id, fields);

export const deleteGame = (id) => deleteRecord(TABLES.games, id);

// Play log
export const listPlays = () =>
  listRecords(TABLES.plays, { pageSize: 1000 }).then(({ records }) => records);

export const addPlay = (fields) => createRecord(TABLES.plays, fields);

export const deletePlay = (id) => deleteRecord(TABLES.plays, id);

// Loans
export const listLoans = () =>
  listRecords(TABLES.loans, { pageSize: 1000 }).then(({ records }) => records);

export const addLoan = (fields) => createRecord(TABLES.loans, fields);

export const updateLoan = (id, fields) => updateRecord(TABLES.loans, id, fields);

export const deleteLoan = (id) => deleteRecord(TABLES.loans, id);
