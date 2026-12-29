import type { Metadata } from 'next';
import T from '../T';
import ReportForm from './ReportForm';

export const metadata: Metadata = { title: 'Report a player' };

export default function Report() {
  return (
    <main className="wrap page page--text">
      <h1><T>Report a player</T></h1>
      <p className="lead"><T>Tell us if someone is breaking the rules. We don’t tell them who reported them.</T></p>
      <ReportForm />
      <p className="aside"><T>If someone is in danger, contact your local emergency services first.</T></p>
    </main>
  );
}
