import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int[] cnt = new int[26];
        for (int i = 0; i < s.length(); i++) cnt[s.charAt(i) - 'a']++;
        List<Integer> f = new ArrayList<>();
        for (int x : cnt) if (x > 0) f.add(x);
        f.sort(Collections.reverseOrder());     // largest counts first
        Set<Integer> used = new HashSet<>();
        long dels = 0;
        for (int x : f) {
            while (x > 0 && used.contains(x)) { x--; dels++; }   // slide down to a free count
            if (x > 0) used.add(x);
        }
        System.out.println(dels);
    }
}
