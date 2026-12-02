import { forwardRef } from 'react';
import { SHOP, METHODS, inWords, fmt, niceDate } from './shop';

function Mark({ className }) {
  return (
    <svg className={className} viewBox="0 0 38 38" aria-hidden="true">
      <rect className="m-bg" width="38" height="38" rx="11" />
      <path className="m-a" d="M9 17.5a14 14 0 0 1 20 0" />
      <path className="m-a" d="M13 22a8.5 8.5 0 0 1 12 0" />
      <circle className="m-d" cx="19" cy="27" r="2.4" />
    </svg>
  );
}

const Bill = forwardRef(function Bill({ d, style }, ref) {
  return (
    <article ref={ref} style={style} className={`sheet${d.items.length > 5 ? ' dense' : ''}`}>
      <section className="main">
        <header className="head">
          <div className="brand">
            <Mark />
            <div><b>{SHOP.name.join(' ')}</b><span>{SHOP.tagline}</span></div>
          </div>
          <div className="ref"><b>Service bill</b></div>
        </header>

        <div className="info">
          <div>
            <h4>Billed to</h4>
            <p>
              <strong>{d.name || '—'}</strong>
              {d.address && <><br />{d.address}</>}
              {d.phone && <><br />{d.phone}</>}
            </p>
          </div>
          <div><h4>Bill no.</h4><p><strong>{d.no}</strong></p></div>
          <div><h4>Date</h4><p><strong>{niceDate(d.date)}</strong></p></div>
        </div>

        <table>
          <thead><tr><th>Item</th><th>Qty</th><th>Rate</th><th>Amount</th></tr></thead>
          <tbody>
            {d.items.map((i) => (
              <tr key={i.id}>
                <td>{i.name}{i.note && <small>{i.note}</small>}</td>
                <td>{i.qty}</td>
                <td>{fmt(i.rate)}</td>
                <td>{fmt(i.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>

        <div className="foot">
          <div className="pay">
            <h4>Payment method</h4>
            <div className="chips">
              {METHODS.map((m) => <span key={m} className={m === d.method ? 'on' : ''}>{m}</span>)}
            </div>
            <p>Amount in words: Rupees {inWords(d.total)} only.</p>
          </div>
          <div className="sum">
            {(d.service > 0 || d.govt === 0) && <div><span>Service charges</span><span>{fmt(d.service)}</span></div>}
            {d.govt > 0 && <div><span>Government fees</span><span>{fmt(d.govt)}</span></div>}
            <div className="tot"><span>Total</span><span>{fmt(d.total)}</span></div>
          </div>
        </div>

        <p className="thanks">Thank you for your business. Please keep this bill for any service queries.</p>
      </section>

      <aside className="ad">
        <Mark className="mk" />
        <h2>{SHOP.name[0]}<br />{SHOP.name[1]}</h2>
        <p className="hook">{SHOP.hook[0]}<br />{SHOP.hook[1]}</p>
        <p className="sub">{SHOP.pitch}</p>
        <ul className="svc">
          {SHOP.services.map((s) => <li key={s}>{s}</li>)}
          <li className="more">And many more online services</li>
        </ul>
        <div className="reach">
          <p className="lbl">Visit or call us</p>
          <address>{SHOP.address[0]}<br />{SHOP.address[1]}</address>
          <p className="tel">{SHOP.phones.map((p) => <span key={p}>{p}</span>)}</p>
        </div>
      </aside>
    </article>
  );
});

export default Bill;
