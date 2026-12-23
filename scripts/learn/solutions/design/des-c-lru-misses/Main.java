import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String[] t = new String(System.in.readAllBytes()).trim().split("\\s+");
        int c = Integer.parseInt(t[0]), n = Integer.parseInt(t[1]);
        // accessOrder = true: every get moves the entry to the end (most recent)
        LinkedHashMap<Long, Boolean> mem = new LinkedHashMap<>(16, 0.75f, true);
        long faults = 0;
        for (int i = 0; i < n; i++) {
            long p = Long.parseLong(t[2 + i]);
            if (mem.get(p) != null) continue;                 // hit (and moved to the end)
            faults++;
            mem.put(p, true);
            if (mem.size() > c) {
                Iterator<Long> it = mem.keySet().iterator();  // the eldest is first
                it.next();
                it.remove();
            }
        }
        System.out.println(faults);
    }
}
