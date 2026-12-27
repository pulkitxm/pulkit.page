# apfs-unlock-linux

Some SanDisk Extreme Pro and WD My Passport drives lock themselves in hardware. If the drive is also formatted as APFS on a Mac, Linux cannot read it even after it is unlocked. These scripts solve both problems, and can mount the drive every time you plug it in.

## What it does

- Unlocks the drive with your password
- Builds, signs and installs an APFS kernel module, with Secure Boot support
- Mounts, unmounts and reports status from one script
- Detects a stale mount after an unplug and clears it before mounting again
- Mounts on plug-in through a udev rule and a systemd unit
- Recovers when the driver drops the mount to read-only

## How it works

A locked drive does not even show its real partition. It appears only after the right SCSI command reaches the drive, which is handled by a modified copy of `wdpassport-utils.py`. The APFS part comes from the linux-apfs-rw driver, built from a pinned version.

A read-write mount counts as a success only after a test file has been written, synced, read back and deleted. A health check runs every 30 seconds. If another program is holding a broken mount open, it names that program and tries again later. It never kills apps and never forces a lazy unmount.

## Good to know

Setup targets Ubuntu and Debian. APFS writing in the driver is experimental, so keep backups, or set `APFS_READONLY=1`. The drive password sits in a plain text `.env` file, and the mount script refuses to run unless only you can read it. After a kernel upgrade you need to run setup again. GPL-2.0, and not affiliated with SanDisk, Western Digital or Apple.
