var RAPIDAPI_KEY = '59ed4abab3msh66dd9f272a30357p113edejsnddf7ba58832a';
var RAPIDAPI_HOST = 'spotify-downloader9.p.rapidapi.com';

function getTrackId(url) {
  try {
    var match = url.match(/track\/([a-zA-Z0-9]+)/);
    return match ? match[1] : null;
  } catch (e) {
    return null;
  }
}

function formatDuration(ms) {
  var minutes = Math.floor(ms / 60000);
  var seconds = Math.floor((ms % 60000) / 1000);
  return minutes + ':' + (seconds < 10 ? '0' : '') + seconds;
}

function showLoader(show) {
  document.getElementById('loader').style.display = show ? 'block' : 'none';
}

function showError(msg) {
  var box = document.getElementById('errorBox');
  box.style.display = 'block';
  box.textContent = '❌ ' + msg;
}

function hideError() {
  document.getElementById('errorBox').style.display = 'none';
}

function hideResult() {
  document.getElementById('resultCard').style.display = 'none';
}

async function fetchSong() {
  var url = document.getElementById('spotifyUrl').value.trim();
  var btn = document.getElementById('fetchBtn');

  hideError();
  hideResult();

  if (!url) {
    showError('Please paste a Spotify song link!');
    return;
  }

  if (!url.includes('spotify.com/track/')) {
    showError('Please enter a valid Spotify track URL!');
    return;
  }

  var trackId = getTrackId(url);
  if (!trackId) {
    showError('Could not extract track ID from URL!');
    return;
  }

  showLoader(true);
  btn.disabled = true;
  btn.textContent = 'Searching...';

  try {
    var response = await fetch(
      'https://spotify-downloader9.p.rapidapi.com/downloadSong?songId=' + trackId,
      {
        method: 'GET',
        headers: {
          'x-rapidapi-key': RAPIDAPI_KEY,
          'x-rapidapi-host': RAPIDAPI_HOST
        }
      }
    );

    var data = await response.json();
    console.log('API Response:', data);

    if (!data || data.success === false) {
      showError('Could not fetch song. Please try another link!');
      return;
    }

    var song = data.data;

    document.getElementById('songName').textContent = song.title || 'Unknown Title';
    document.getElementById('songArtist').textContent = '🎤 ' + (song.artist || 'Unknown Artist');
    document.getElementById('songAlbum').textContent = '💿 ' + (song.album || '');
    document.getElementById('songDuration').textContent = '⏱️ ' + (song.duration ? formatDuration(song.duration) : '');

    if (song.cover) {
      document.getElementById('songThumb').src = song.cover;
    }

    if (song.download_url) {
      document.getElementById('audioPlayer').src = song.download_url;
      var dlBtn = document.getElementById('downloadBtn');
      dlBtn.href = song.download_url;
      dlBtn.download = (song.title || 'song') + '.mp3';
    }

    document.getElementById('resultCard').style.display = 'flex';

  } catch (err) {
    console.error(err);
    showError('Something went wrong! Please try again.');
  } finally {
    showLoader(false);
    btn.disabled = false;
    btn.textContent = 'Search';
  }
}

document.getElementById('spotifyUrl').addEventListener('keypress', function(e) {
  if (e.key === 'Enter') fetchSong();
});