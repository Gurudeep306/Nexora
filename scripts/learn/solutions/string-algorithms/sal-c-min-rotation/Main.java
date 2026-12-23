import java.io.*;

public class Main {
    public static void main(String[] args) throws IOException {
        String s = new String(System.in.readAllBytes()).trim().split("\\s+")[0];
        int n = s.length(), i = 0, j = 1, k = 0;   // two candidate starts, k letters agree
        while (i < n && j < n && k < n) {
            char a = s.charAt((i + k) % n), b = s.charAt((j + k) % n);
            if (a == b) { k++; continue; }
            if (a > b) i += k + 1;   // i .. i+k all lose
            else j += k + 1;
            if (i == j) j++;
            k = 0;
        }
        int st = Math.min(i, j);
        System.out.println(s.substring(st) + s.substring(0, st));
    }
}
