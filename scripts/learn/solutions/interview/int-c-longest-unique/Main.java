import java.io.*;
import java.util.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new BufferedReader(new InputStreamReader(System.in)).readLine().trim();
        int[] last = new int[128];          // last index of each character
        Arrays.fill(last, -1);
        int left = 0, best = 0;
        for (int right = 0; right < s.length(); right++) {
            char c = s.charAt(right);
            if (last[c] >= left) left = last[c] + 1;   // repeat inside the window: jump past it
            last[c] = right;
            best = Math.max(best, right - left + 1);
        }
        System.out.println(best);
    }
}
