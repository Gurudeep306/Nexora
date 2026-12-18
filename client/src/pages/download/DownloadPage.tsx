/*
  /download (docs/redesign/06 E12; Linear's download page as the model): the
  app for Mac and Windows, for members and visitors. Under Nexora Ink only;
  with the switch off the address goes to the landing, whose sign-in panel
  already offers the installers.
*/
import { Link } from 'react-router-dom'
import { useAuth } from '@/context/AuthContext'
import { inDesktopApp } from '@/lib/desktopApp'
import { GetTheApp } from './GetTheApp'

export default function DownloadPage() {
  const { user } = useAuth()
  return (
    <main className="dl" id="main">
      <header className="dl-head">
        <h1 className="dl-title">Get the app</h1>
        <p className="dl-lead">NexoraGuru for Mac and Windows. It updates itself.</p>
      </header>
      {inDesktopApp() ? <p className="dl-lead">You’re using the app already.</p> : <GetTheApp />}
      <p className="dl-foot">
        Or keep using the site in your browser: <Link to={user ? '/hub' : '/'}>{user ? 'go to Home' : 'go to NexoraGuru'}</Link>.
      </p>
    </main>
  )
}
