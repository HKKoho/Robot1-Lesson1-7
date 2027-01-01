-- Find Robots: double-click this app (compiled with osacompile, see
-- mac-app/README.md) to see every Robot Lab on the network and either
-- open its web lab in Safari, or open a Terminal with SSH ready to go --
-- no typing an IP address or hostname by hand, either way.

set shPath to POSIX path of (path to resource "find_robots.sh")
set prefsFile to (POSIX path of (path to application support folder from user domain)) & "FindRobots-last-user.txt"

display dialog "Looking for robots on the network…" buttons {} giving up after 1

try
	set rawResults to do shell script quoted form of shPath
on error
	set rawResults to ""
end try

if rawResults is "" then
	display alert "No robots found" message "Make sure the Pi is powered on and connected (Wi-Fi, or a direct Ethernet/USB-C cable), then try again." as warning
	return
end if

set AppleScript's text item delimiters to linefeed
set resultLines to text items of rawResults
set AppleScript's text item delimiters to ""

set robotNames to {}
set robotURLs to {}
repeat with aLine in resultLines
	if aLine contains "|" then
		set AppleScript's text item delimiters to "|"
		set parts to text items of aLine
		set AppleScript's text item delimiters to ""
		set end of robotNames to (item 1 of parts)
		set end of robotURLs to (item 2 of parts)
	end if
end repeat

if (count of robotNames) is 0 then
	display alert "No robots found" message "Make sure the Pi is powered on and connected (Wi-Fi, or a direct Ethernet/USB-C cable), then try again." as warning
	return
end if

set chosen to choose from list robotNames with title "Robots on this network" with prompt "Pick a robot:" default items (item 1 of robotNames)
if chosen is false then return
set chosenName to item 1 of chosen

set chosenURL to ""
repeat with i from 1 to (count of robotNames)
	if (item i of robotNames) is chosenName then set chosenURL to (item i of robotURLs)
end repeat

set howTo to choose from list {"Open Web Lab (Safari)", "Open Terminal (SSH)"} with title chosenName with prompt "How do you want to connect?" default items {"Open Web Lab (Safari)"}
if howTo is false then return

if (item 1 of howTo) is "Open Web Lab (Safari)" then
	open location chosenURL
else
	-- chosenURL looks like http://hostname:port -- strip both to get just the hostname.
	set hostPart to text 8 thru (length of chosenURL) of chosenURL -- drop "http://"
	set AppleScript's text item delimiters to ":"
	set hostOnly to text item 1 of hostPart
	set AppleScript's text item delimiters to ""

	set lastUser to ""
	try
		set lastUser to do shell script "cat " & quoted form of prefsFile
	end try

	set userAnswer to text returned of (display dialog "SSH username for " & hostOnly & ":" default answer lastUser with title "Connect to " & chosenName)
	if userAnswer is not "" then
		try
			do shell script "echo " & quoted form of userAnswer & " > " & quoted form of prefsFile
		end try
	end if

	tell application "Terminal"
		activate
		do script "ssh " & userAnswer & "@" & hostOnly
	end tell
end if
