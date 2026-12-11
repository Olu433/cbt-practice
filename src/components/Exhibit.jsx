// A data table that goes with a numerical question (transcribed from the source chart or table).
export function Exhibit({ table }) {
  const cols = table.columns || [];
  const isNum = (v) => typeof v === 'number' || /^[-−]?[£$€]?[\d,.]+%?$/.test(String(v).trim());
  return (
    <figure className="exhibit">
      {table.title && <figcaption>{table.title}</figcaption>}
      <div className="exhibit-scroll">
        <table>
          {cols.length > 0 && <thead><tr>{cols.map((c, i) => <th key={i} scope="col" className={i ? 'num' : ''}>{c}</th>)}</tr></thead>}
          <tbody>
            {table.rows.map((r, i) => (
              <tr key={i} className={/^total/i.test(String(r[0])) ? 'total' : ''}>
                {r.map((c, j) => (j === 0 && cols.length ? <th key={j} scope="row">{c}</th> : <td key={j} className={isNum(c) ? 'num' : ''}>{typeof c === 'number' ? c.toLocaleString('en-GB') : c}</td>))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {table.note && <p className="exhibit-note">{table.note}</p>}
    </figure>
  );
}
