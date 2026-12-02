// Curated Iconoir icons (https://iconoir.com). Only icons listed here are bundled.
// To add one: import its SVG below and add it to the `icons` map.
// Browse names at https://iconoir.com — files live in node_modules/iconoir/icons/regular.

import home from 'iconoir/icons/regular/home.svg?raw';
import menu from 'iconoir/icons/regular/menu.svg?raw';
import xmark from 'iconoir/icons/regular/xmark.svg?raw';
import check from 'iconoir/icons/regular/check.svg?raw';
import search from 'iconoir/icons/regular/search.svg?raw';
import sunLight from 'iconoir/icons/regular/sun-light.svg?raw';
import halfMoon from 'iconoir/icons/regular/half-moon.svg?raw';
import user from 'iconoir/icons/regular/user.svg?raw';
import bell from 'iconoir/icons/regular/bell.svg?raw';
import settings from 'iconoir/icons/regular/settings.svg?raw';
import plus from 'iconoir/icons/regular/plus.svg?raw';
import trash from 'iconoir/icons/regular/trash.svg?raw';
import editPencil from 'iconoir/icons/regular/edit-pencil.svg?raw';
import arrowRight from 'iconoir/icons/regular/arrow-right.svg?raw';
import arrowUpRight from 'iconoir/icons/regular/arrow-up-right.svg?raw';
import navArrowDown from 'iconoir/icons/regular/nav-arrow-down.svg?raw';
import navArrowRight from 'iconoir/icons/regular/nav-arrow-right.svg?raw';
import navArrowLeft from 'iconoir/icons/regular/nav-arrow-left.svg?raw';
import navArrowUp from 'iconoir/icons/regular/nav-arrow-up.svg?raw';
import warningTriangle from 'iconoir/icons/regular/warning-triangle.svg?raw';
import infoCircle from 'iconoir/icons/regular/info-circle.svg?raw';
import checkCircle from 'iconoir/icons/regular/check-circle.svg?raw';
import xmarkCircle from 'iconoir/icons/regular/xmark-circle.svg?raw';
import copy from 'iconoir/icons/regular/copy.svg?raw';
import github from 'iconoir/icons/regular/github.svg?raw';
import mail from 'iconoir/icons/regular/mail.svg?raw';
import lock from 'iconoir/icons/regular/lock.svg?raw';
import eye from 'iconoir/icons/regular/eye.svg?raw';
import eyeClosed from 'iconoir/icons/regular/eye-closed.svg?raw';
import refresh from 'iconoir/icons/regular/refresh.svg?raw';
import download from 'iconoir/icons/regular/download.svg?raw';
import upload from 'iconoir/icons/regular/upload.svg?raw';
import star from 'iconoir/icons/regular/star.svg?raw';
import heart from 'iconoir/icons/regular/heart.svg?raw';
import calendar from 'iconoir/icons/regular/calendar.svg?raw';
import link from 'iconoir/icons/regular/link.svg?raw';
import globe from 'iconoir/icons/regular/globe.svg?raw';
import code from 'iconoir/icons/regular/code.svg?raw';
import flash from 'iconoir/icons/regular/flash.svg?raw';
import moreHoriz from 'iconoir/icons/regular/more-horiz.svg?raw';
import filter from 'iconoir/icons/regular/filter.svg?raw';
import logOut from 'iconoir/icons/regular/log-out.svg?raw';
import logIn from 'iconoir/icons/regular/log-in.svg?raw';
import database from 'iconoir/icons/regular/database.svg?raw';
import appWindow from 'iconoir/icons/regular/app-window.svg?raw';
import palette from 'iconoir/icons/regular/palette.svg?raw';
import play from 'iconoir/icons/regular/play.svg?raw';
import rocket from 'iconoir/icons/regular/rocket.svg?raw';
import terminal from 'iconoir/icons/regular/terminal.svg?raw';
import sparks from 'iconoir/icons/regular/sparks.svg?raw';

export const icons = {
	home: home,
	menu: menu,
	xmark: xmark,
	check: check,
	search: search,
	'sun-light': sunLight,
	'half-moon': halfMoon,
	user: user,
	bell: bell,
	settings: settings,
	plus: plus,
	trash: trash,
	'edit-pencil': editPencil,
	'arrow-right': arrowRight,
	'arrow-up-right': arrowUpRight,
	'nav-arrow-down': navArrowDown,
	'nav-arrow-right': navArrowRight,
	'nav-arrow-left': navArrowLeft,
	'nav-arrow-up': navArrowUp,
	'warning-triangle': warningTriangle,
	'info-circle': infoCircle,
	'check-circle': checkCircle,
	'xmark-circle': xmarkCircle,
	copy: copy,
	github: github,
	mail: mail,
	lock: lock,
	eye: eye,
	'eye-closed': eyeClosed,
	refresh: refresh,
	download: download,
	upload: upload,
	star: star,
	heart: heart,
	calendar: calendar,
	link: link,
	globe: globe,
	code: code,
	flash: flash,
	'more-horiz': moreHoriz,
	filter: filter,
	'log-out': logOut,
	'log-in': logIn,
	database: database,
	'app-window': appWindow,
	palette: palette,
	play: play,
	rocket: rocket,
	terminal: terminal,
	sparks: sparks
} as const;

export type IconName = keyof typeof icons;
