# Every phone command has a time limit, so one that hangs cannot stop the whole run.
ADB=$(command -v adb)
adb() { timeout 60 "$ADB" "$@"; }
mkdir -p shots; P=zw.co.rnbdancehalllovers.app.debug
adb install -r -g android/app/build/outputs/apk/debug/app-debug.apk
adb shell settings put global hide_error_dialogs 1; sleep 15
shot() { adb exec-out screencap -p > "shots/$1.png"; }
tap() {
  adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; adb pull -q /sdcard/u.xml u.xml
  python3 - "$1" > at.txt <<'PY'
import re,sys
for m in re.finditer(r'<node [^>]*>',open('u.xml').read()):
    n=m.group(0)
    if re.search(r'(text|content-desc)="(%s)"'%sys.argv[1],n):
        a=list(map(int,re.findall(r'\d+',re.search(r'bounds="([^"]+)"',n).group(1))));print((a[0]+a[2])//2,(a[1]+a[3])//2);break
PY
  [ -s at.txt ] && adb shell input tap $(cat at.txt) || echo "not found: $1" >> shots/walk.txt
}
adb shell am start -W -n $P/zw.co.rnbdancehalllovers.app.MainActivity; sleep 10; shot 00-start
for i in 1 2 3 4 5 6 7 8 9 10; do
  tap "Both|Harare|All ages|Friends|With friends|Any|Everything|Get started|Start|Continue|Next|Skip|Done|Let.s go|Finish|Enter"; sleep 3; shot "0$i-onboarding"
  adb shell uiautomator dump /sdcard/u.xml >/dev/null 2>&1; adb pull -q /sdcard/u.xml u.xml; grep -q 'content-desc="Feed"' u.xml && break
done
sleep 20; shot home
for s in Tickets Map Feed Merch Profile; do tap $s; sleep 14; shot $(echo $s | tr A-Z a-z); done
tap Feed; sleep 6; tap Music; sleep 25; shot music0; adb shell input swipe 540 1700 540 700 900; sleep 3; tap Play; sleep 9; shot music1
for n in 2 3 4; do adb shell input swipe 540 1700 540 400 700; sleep 8; shot music$n; done
for n in 1 2 3 4 5 6; do adb shell input swipe 540 500 540 1900 200; done; sleep 2; tap Posts; sleep 4; tap "RnB Dancehall Lovers, story"; sleep 3; shot story; adb shell input keyevent 4; sleep 2
tap Profile; sleep 4; for n in 1 2 3; do adb shell input swipe 540 1700 540 700 400; done; sleep 2; tap "RnB Dancehall Lovers"; sleep 6; shot official; adb shell input keyevent 4; sleep 2
for s in Merch Tickets; do tap $s; sleep 5; for n in 1 2 3 4; do adb shell input swipe 540 1700 540 500 300; done; sleep 4; shot vendors-$(echo $s | tr A-Z a-z); done
adb shell am start -W -a android.intent.action.VIEW -d "https://rnbdancehalllovers.co.zw/events/6" $P; sleep 10; shot event
adb shell am start -W -a android.intent.action.VIEW -d "https://rnbdancehalllovers.co.zw/shop?item=2" $P; sleep 10; shot product
adb logcat -d | grep -E "AndroidRuntime|FATAL" | head -60 > shots/crash.txt || true

adb logcat -d -t 400 > shots/log.txt || true; ls -t /tmp/android-runner 2>/dev/null | head > shots/emu.txt; free -m >> shots/emu.txt; [ -n "$(find shots -name home.png -size +1k)" ] || { echo "The test phone stopped before any picture was taken."; exit 1; }
