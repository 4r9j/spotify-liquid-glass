# Spotify Liquid Glass

Un thème sombre façon verre pour Spotify sur Windows, avec une vue plein écran : un vinyle qui tourne et les paroles en énorme.

- Fond coloré par la pochette du morceau en cours
- Vinyle avec un bras de lecture qui avance avec la musique
- Paroles synchronisées : clique sur une ligne pour aller à ce moment du morceau
- Contrôles de lecture et de volume

## Installation

1. Installe Spotify depuis [spotify.com](https://www.spotify.com/download/) (la version du Microsoft Store pose souvent problème) et connecte-toi.
2. Installe [Spicetify](https://spicetify.app).
3. Ouvre PowerShell **sans** les droits administrateur et colle :

```powershell
irm https://raw.githubusercontent.com/4r9j/spotify-liquid-glass/main/install.ps1 | iex
```

Spotify redémarre avec le thème. Pour mettre à jour, relance la même commande.

## Utilisation

Lance une musique, puis clique sur l'icône de disque dans la barre du lecteur. `Échap` ferme la vue.

## Ça a disparu après une mise à jour de Spotify

```powershell
spicetify backup apply
```

Si ça ne suffit pas, lance `spicetify update`, puis recommence.

## Désinstallation

```powershell
irm https://raw.githubusercontent.com/4r9j/spotify-liquid-glass/main/uninstall.ps1 | iex
```

## Bon à savoir

Projet non officiel, sans lien avec Spotify, Apple ou Spicetify. Il change seulement l'apparence : il ne bloque pas les pubs et ne débloque pas Premium. Les paroles viennent de Spotify et ne sont pas disponibles pour tous les titres.
