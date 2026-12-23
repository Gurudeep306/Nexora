import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));
        int n = Integer.parseInt(br.readLine().trim());
        StringTokenizer st = new StringTokenizer(br.readLine());
        HashSet<Long> set = new HashSet<>();
        for (int i = 0; i < n; i++) set.add(Long.parseLong(st.nextToken()));
        int best = 0;
        for (long x : set) {
            if (set.contains(x - 1)) continue;                 // not the start of a run
            long y = x;
            while (set.contains(y + 1)) y++;                   // walk up the run
            best = Math.max(best, (int) (y - x + 1));
        }
        System.out.println(best);
    }
}
