import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowLeft, Images, LogOut } from 'lucide-react'
import FloatingPhotoGallery from '../components/FloatingPhotoGallery'
import Folder from '../components/Folder/Folder'
import { myGalleryFolders } from '../data/site'
import { useReveal } from '../hooks/useReveal'
import { useAuth } from '../context/AuthContext'
import { useSmoothScroll } from '../context/SmoothScrollContext'

const getFolderScale = () => {
  if (typeof window === 'undefined') return 1.22
  const width = window.innerWidth
  if (width <= 640) return 0.85
  if (width <= 1079) return 1
  return 1.22
}

export default function GalleryPage() {
  const pageRef = useRef(null)
  const [activeFolderId, setActiveFolderId] = useState(null)
  const [initialPhotoId, setInitialPhotoId] = useState(null)
  const [previewFolderId, setPreviewFolderId] = useState(null)
  const [folderScale, setFolderScale] = useState(getFolderScale)
  const [loggingOut, setLoggingOut] = useState(false)
  const { logout } = useAuth()
  const navigate = useNavigate()
  const { scrollTo } = useSmoothScroll()

  useReveal(pageRef, [activeFolderId])

  useEffect(() => {
    document.title = 'MY GALERY | Jihan Fauzi'
    window.scrollTo(0, 0)
  }, [])

  useEffect(() => {
    const updateScale = () => setFolderScale(getFolderScale())
    updateScale()
    window.addEventListener('resize', updateScale)
    return () => window.removeEventListener('resize', updateScale)
  }, [])

  const activeFolder = activeFolderId
    ? myGalleryFolders.find(folder => folder.id === activeFolderId)
    : null

  const openFolder = (id, photoId = null) => {
    setPreviewFolderId(null)
    setActiveFolderId(id)
    setInitialPhotoId(photoId)
    scrollTo(0, { duration: 0.9 })
  }

  const closeFolder = () => {
    setPreviewFolderId(null)
    setActiveFolderId(null)
    setInitialPhotoId(null)
    scrollTo(0, { duration: 0.9 })
  }

  const handleLogout = async () => {
    if (loggingOut) return
    setLoggingOut(true)
    try {
      await logout()
      navigate('/admin-login', { replace: true })
    } finally {
      setLoggingOut(false)
    }
  }

  return (
    <main
      className={`gallery-page${activeFolder ? ' gallery-page--stage' : ''}`}
      ref={pageRef}
      onContextMenu={event => event.preventDefault()}
      onDragStart={event => event.preventDefault()}
    >
      {activeFolder ? (
        <FloatingPhotoGallery
          key={activeFolder.id}
          photos={activeFolder.images}
          title={activeFolder.label}
          count={activeFolder.images.length}
          folderId={activeFolder.id}
          initialPhotoId={initialPhotoId}
          onBack={closeFolder}
          onLogout={handleLogout}
          loggingOut={loggingOut}
        />
      ) : (
        <>
          <div className="gallery-page-blob gallery-page-blob--1" aria-hidden="true" />
          <div className="gallery-page-blob gallery-page-blob--2" aria-hidden="true" />

          <div className="gallery-page-inner">
            <div className="gallery-page-topbar">
              <Link className="detail-back" to="/" state={{ scrollTo: 'About' }}>
                <ArrowLeft size={18} aria-hidden="true" />
                Kembali ke About
              </Link>

              <button
                type="button"
                className="gallery-logout-btn"
                onClick={handleLogout}
                disabled={loggingOut}
              >
                <LogOut size={16} aria-hidden="true" />
                {loggingOut ? 'Keluar...' : 'LOGOUT'}
              </button>
            </div>

            <header className="gallery-page-head" data-reveal>
              <span className="gallery-page-eyebrow">
                <Images size={16} aria-hidden="true" />
                Personal Album
              </span>
              <h1 className="gallery-page-title">MY GALERY</h1>
              <p className="gallery-page-sub">
                Arsip foto perjalanan hidup, dari masa kecil sampai kenangan
                sekolah. Buka folder, lalu klik fotonya untuk memperbesar.
              </p>
            </header>

            <section
              className="my-gallery-folders"
              aria-label="Folder galeri"
              data-reveal
            >
              {myGalleryFolders.map(folder => (
                <div
                  key={folder.id}
                  className={`gallery-folder${previewFolderId === folder.id ? ' is-open' : ''}`}
                >
                  <Folder
                    mode="book"
                    variant="glass"
                    color="#7aa7ff"
                    theme="dark"
                    label={folder.label}
                    size={folderScale}
                    layout="spread"
                    draggable={false}
                    items={folder.images.slice(0, 6).map(image => ({
                      title: image.alt,
                      image: image.src,
                      alt: image.alt,
                      photoId: image.id,
                    }))}
                    onOpenChange={open =>
                      setPreviewFolderId(current => {
                        if (open) return folder.id
                        return current === folder.id ? null : current
                      })
                    }
                    onItemClick={item =>
                      openFolder(folder.id, item?.photoId ?? null)
                    }
                  />
                </div>
              ))}
            </section>
          </div>
        </>
      )}
    </main>
  )
}
