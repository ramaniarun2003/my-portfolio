import Brand from './Brand.jsx';
import { CAPSTONE_PATH, HOME_PATH } from '../data/site';

// 404 page. CloudFront serves this file for missing paths.
export default function NotFound() {
  return (
    <div className="case">
      <header className="case__header">
        <div className="case__bar">
          <Brand href={HOME_PATH} />
          <nav className="case__nav" aria-label="Primary">
            <a href={HOME_PATH}>← Back home</a>
            <a href={CAPSTONE_PATH}>Capstone write-up</a>
          </nav>
        </div>
      </header>
      <main className="case__top">
        <p className="label">404</p>
        <h1 className="case__title">Page not found</h1>
        <p className="case__subtitle">There is nothing at this address.</p>
        <p className="case__action"><a className="btn" href={HOME_PATH}>Back to the home page</a></p>
      </main>
    </div>
  );
}
